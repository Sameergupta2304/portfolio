from django.db import models

from apps.core.models import OrderedModel, SingletonModel, TimeStampedModel
from apps.core.validators import validate_image_upload


class SiteProfile(SingletonModel, TimeStampedModel):
    name = models.CharField(max_length=120, default="Sameer Gupta")
    positioning = models.CharField(
        max_length=200, default="Developer. Builder. Creative Thinker."
    )
    roles = models.JSONField(
        default=list,
        blank=True,
        help_text="Rotating hero roles, e.g. ['Full-Stack Developer', 'AI/ML Enthusiast'].",
    )
    intro = models.TextField(
        blank=True,
        default="",
        help_text="Short hero introduction.",
    )
    about_heading = models.CharField(max_length=200, blank=True, default="")
    about_text = models.TextField(blank=True, default="")
    philosophy = models.TextField(
        blank=True, default="", help_text="One-line philosophy shown as a pull quote."
    )
    education = models.CharField(max_length=200, blank=True, default="")
    photo = models.ImageField(
        upload_to="profile/", blank=True, validators=[validate_image_upload]
    )
    photo_alt = models.CharField(max_length=200, blank=True, default="")
    resume = models.FileField(upload_to="profile/resume/", blank=True)

    def __str__(self):
        return self.name


class Organization(SingletonModel, TimeStampedModel):
    name = models.CharField(max_length=160, blank=True, default="")
    logo = models.ImageField(
        upload_to="organization/", blank=True, validators=[validate_image_upload]
    )
    description = models.TextField(blank=True, default="")
    role = models.CharField(max_length=160, blank=True, default="")
    website = models.URLField(blank=True, default="")
    activities = models.TextField(blank=True, default="")
    socials = models.JSONField(
        default=list,
        blank=True,
        help_text="List of {label, url} objects.",
    )
    projects = models.ManyToManyField(
        "projects.Project",
        blank=True,
        related_name="organizations",
        help_text="Projects related to this organisation.",
    )

    def __str__(self):
        return self.name or "Organisation"


class OrganizationImage(OrderedModel, TimeStampedModel):
    organization = models.ForeignKey(
        Organization, related_name="images", on_delete=models.CASCADE
    )
    image = models.ImageField(
        upload_to="organization/gallery/", validators=[validate_image_upload]
    )
    caption = models.CharField(max_length=200, blank=True, default="")

    class Meta(OrderedModel.Meta):
        ordering = ["order", "id"]

    def __str__(self):
        return self.caption or f"Organisation image {self.pk}"
