from django.db import models
from django.utils.text import slugify


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class SingletonModel(models.Model):
    """Enforces exactly one row (pk=1) for configuration-style models."""

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class OrderedModel(models.Model):
    order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        abstract = True
        ordering = ["order", "id"]


class SocialLink(OrderedModel, TimeStampedModel):
    platform = models.CharField(
        max_length=40,
        help_text="Short key used by the frontend, e.g. github, linkedin, instagram.",
    )
    label = models.CharField(max_length=80, blank=True)
    url = models.URLField(max_length=500)
    visible = models.BooleanField(default=True)

    class Meta(OrderedModel.Meta):
        constraints = [
            models.UniqueConstraint(fields=["platform"], name="unique_social_platform"),
        ]

    def __str__(self):
        return self.label or self.platform


class SiteSection(OrderedModel, TimeStampedModel):
    key = models.SlugField(max_length=60, unique=True)
    eyebrow = models.CharField(max_length=80, blank=True)
    title = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    visible = models.BooleanField(default=True)

    class Meta(OrderedModel.Meta):
        ordering = ["order", "id"]

    def __str__(self):
        return self.key


class SiteSettings(SingletonModel, TimeStampedModel):
    site_title = models.CharField(max_length=160, default="Sameer Gupta - Portfolio")
    meta_description = models.TextField(
        blank=True,
        default="Developer, builder and creative thinker crafting thoughtful digital experiences.",
    )
    og_image = models.ImageField(upload_to="settings/", blank=True)
    contact_email = models.EmailField(blank=True, default="")
    location = models.CharField(max_length=120, blank=True)
    canonical_url = models.URLField(blank=True, default="")
    footer_note = models.CharField(max_length=240, blank=True)
    availability = models.CharField(
        max_length=160,
        blank=True,
        help_text="Optional availability line, e.g. 'Open to collaborations'.",
    )

    class Meta:
        verbose_name_plural = "Site settings"

    def __str__(self):
        return self.site_title


class Interest(OrderedModel, TimeStampedModel):
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="interests/", blank=True)

    class Meta(OrderedModel.Meta):
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


def unique_slug(instance, value, slug_field="slug", max_length=180):
    base = slugify(value)[:max_length] or "item"
    candidate = base
    model = type(instance)
    counter = 2
    queryset = model.objects.exclude(pk=instance.pk)
    while queryset.filter(**{slug_field: candidate}).exists():
        suffix = f"-{counter}"
        candidate = f"{base[: max_length - len(suffix)]}{suffix}"
        counter += 1
    return candidate
