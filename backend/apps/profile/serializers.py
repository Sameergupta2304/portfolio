import os

from django.conf import settings
from rest_framework import serializers

from apps.projects.models import Project

from .models import Organization, OrganizationImage, SiteProfile


class SiteProfileSerializer(serializers.ModelSerializer):
    photo = serializers.ImageField(required=False, allow_null=True)
    resume = serializers.FileField(required=False, allow_null=True)
    roles = serializers.ListField(
        child=serializers.CharField(max_length=80),
        required=False,
        max_length=12,
        allow_empty=True,
    )

    class Meta:
        model = SiteProfile
        fields = [
            "name",
            "positioning",
            "roles",
            "intro",
            "about_heading",
            "about_text",
            "philosophy",
            "education",
            "photo",
            "photo_alt",
            "resume",
            "updated_at",
        ]
        read_only_fields = ["updated_at"]

    def validate_resume(self, value):
        if not value:
            return value
        extension = os.path.splitext(value.name)[1].lower()
        if extension != ".pdf":
            raise serializers.ValidationError("The resume must be a PDF file.")
        if value.size > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
            raise serializers.ValidationError(
                f"The resume is larger than {settings.MAX_UPLOAD_SIZE_MB} MB."
            )
        return value


class OrganizationImageSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=True)

    class Meta:
        model = OrganizationImage
        fields = ["id", "organization", "image", "caption", "order"]
        read_only_fields = ["id"]


class OrganizationProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "name", "slug", "short_description", "cover_image"]


class OrganizationSerializer(serializers.ModelSerializer):
    logo = serializers.ImageField(required=False, allow_null=True)
    images = OrganizationImageSerializer(many=True, read_only=True)
    projects = serializers.SerializerMethodField()
    project_ids = serializers.PrimaryKeyRelatedField(
        queryset=Project.objects.all(),
        many=True,
        write_only=True,
        required=False,
        source="projects",
    )
    socials = serializers.ListField(
        child=serializers.DictField(), required=False, allow_empty=True
    )

    class Meta:
        model = Organization
        fields = [
            "name",
            "logo",
            "description",
            "role",
            "website",
            "activities",
            "socials",
            "projects",
            "project_ids",
            "images",
            "updated_at",
        ]
        read_only_fields = ["updated_at"]

    def get_projects(self, obj):
        queryset = obj.projects.all()
        if not self.context.get("include_unpublished_projects"):
            queryset = queryset.filter(published=True)
        return OrganizationProjectSerializer(queryset, many=True, context=self.context).data

    def validate_socials(self, value):
        cleaned = []
        for item in value:
            label = str(item.get("label", "")).strip()
            url = str(item.get("url", "")).strip()
            if not url:
                continue
            if not url.startswith(("http://", "https://")):
                raise serializers.ValidationError("Social links must start with http(s)://.")
            cleaned.append({"label": label or url, "url": url})
        return cleaned
