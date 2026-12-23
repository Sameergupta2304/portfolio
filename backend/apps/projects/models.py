from django.db import models

from apps.core.models import TimeStampedModel, unique_slug
from apps.core.validators import validate_image_upload


class Project(TimeStampedModel):
    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    short_description = models.CharField(max_length=320, blank=True, default="")
    description = models.TextField(blank=True, default="")
    category = models.CharField(max_length=80, blank=True, default="")
    tech = models.JSONField(default=list, blank=True)
    cover_image = models.ImageField(
        upload_to="projects/covers/", blank=True, validators=[validate_image_upload]
    )
    live_url = models.URLField(max_length=500, blank=True, default="")
    github_url = models.URLField(max_length=500, blank=True, default="")
    extra_links = models.JSONField(
        default=list,
        blank=True,
        help_text="List of {label, url} objects.",
    )
    featured = models.BooleanField(default=False)
    published = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0, db_index=True)
    completed_on = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["order", "-created_at"]
        indexes = [
            models.Index(fields=["published", "order"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class ProjectImage(TimeStampedModel):
    project = models.ForeignKey(
        Project, related_name="images", on_delete=models.CASCADE
    )
    image = models.ImageField(
        upload_to="projects/gallery/", validators=[validate_image_upload]
    )
    caption = models.CharField(max_length=200, blank=True, default="")
    order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.project.name} - image {self.pk}"
