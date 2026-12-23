from django.db import models

from apps.core.models import TimeStampedModel
from apps.core.validators import validate_image_upload


class SkillCategory(TimeStampedModel):
    name = models.CharField(max_length=80, unique=True)
    order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name_plural = "Skill categories"

    def __str__(self):
        return self.name


class Skill(TimeStampedModel):
    category = models.ForeignKey(
        SkillCategory, related_name="skills", on_delete=models.CASCADE
    )
    name = models.CharField(max_length=80)
    order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["category", "name"], name="unique_skill_per_category"
            ),
        ]

    def __str__(self):
        return f"{self.category.name}: {self.name}"


class Experience(TimeStampedModel):
    position = models.CharField(max_length=160)
    organization = models.CharField(max_length=160)
    description = models.TextField(blank=True, default="")
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    link = models.URLField(max_length=500, blank=True, default="")
    order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["order", "-start_date", "id"]
        verbose_name_plural = "Experience"

    def __str__(self):
        return f"{self.position} - {self.organization}"


class Achievement(TimeStampedModel):
    title = models.CharField(max_length=160)
    description = models.TextField(blank=True, default="")
    date = models.DateField(null=True, blank=True)
    category = models.CharField(max_length=80, blank=True, default="")
    image = models.ImageField(
        upload_to="achievements/", blank=True, validators=[validate_image_upload]
    )
    reference_url = models.URLField(max_length=500, blank=True, default="")
    order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["order", "-date", "id"]

    def __str__(self):
        return self.title
