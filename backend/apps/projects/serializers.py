from rest_framework import serializers

from .models import Project, ProjectImage


class ProjectImageSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=True)

    class Meta:
        model = ProjectImage
        fields = ["id", "project", "image", "caption", "order"]
        read_only_fields = ["id"]


class ProjectListSerializer(serializers.ModelSerializer):
    cover_image = serializers.ImageField(read_only=True)
    image_count = serializers.IntegerField(source="images.count", read_only=True)

    class Meta:
        model = Project
        fields = [
            "id",
            "name",
            "slug",
            "short_description",
            "category",
            "tech",
            "cover_image",
            "image_count",
            "featured",
            "completed_on",
            "order",
            "live_url",
            "github_url",
        ]


class ProjectDetailSerializer(serializers.ModelSerializer):
    cover_image = serializers.ImageField(required=False, allow_null=True)
    images = ProjectImageSerializer(many=True, read_only=True)
    tech = serializers.ListField(
        child=serializers.CharField(max_length=60), required=False, max_length=30
    )
    extra_links = serializers.ListField(
        child=serializers.DictField(), required=False, max_length=10
    )

    class Meta:
        model = Project
        fields = [
            "id",
            "name",
            "slug",
            "short_description",
            "description",
            "category",
            "tech",
            "cover_image",
            "images",
            "live_url",
            "github_url",
            "extra_links",
            "featured",
            "published",
            "order",
            "completed_on",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {"slug": {"required": False, "allow_blank": True}}

    def validate_extra_links(self, value):
        cleaned = []
        for item in value:
            label = str(item.get("label", "")).strip()
            url = str(item.get("url", "")).strip()
            if not url:
                continue
            if not url.startswith(("http://", "https://")):
                raise serializers.ValidationError("Links must start with http(s)://.")
            cleaned.append({"label": label or url, "url": url})
        return cleaned
