from rest_framework import serializers

from .models import Interest, SiteSection, SiteSettings, SocialLink
from .validators import validate_image_upload


class SiteSettingsSerializer(serializers.ModelSerializer):
    og_image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = SiteSettings
        fields = [
            "site_title",
            "meta_description",
            "og_image",
            "contact_email",
            "location",
            "canonical_url",
            "footer_note",
            "availability",
            "updated_at",
        ]
        read_only_fields = ["updated_at"]

    def validate_og_image(self, value):
        return validate_image_upload(value) if value else value


class SiteSectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSection
        fields = ["id", "key", "eyebrow", "title", "description", "visible", "order"]
        read_only_fields = ["id"]


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = ["id", "platform", "label", "url", "visible", "order"]
        read_only_fields = ["id"]


class InterestSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Interest
        fields = ["id", "title", "description", "image", "order"]
        read_only_fields = ["id"]

    def validate_image(self, value):
        return validate_image_upload(value) if value else value
