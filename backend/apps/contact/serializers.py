from rest_framework import serializers

from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "is_read", "created_at"]
        read_only_fields = ["id", "created_at"]


class ContactCreateSerializer(serializers.ModelSerializer):
    # Honeypot: real visitors never see or fill this field.
    company = serializers.CharField(
        required=False, allow_blank=True, write_only=True, max_length=200
    )

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "subject", "message", "company"]

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Please share your name.")
        return value

    def validate_subject(self, value):
        value = value.strip()
        if len(value) < 3:
            raise serializers.ValidationError("Add a short subject.")
        return value

    def validate_message(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError("Your message is a little too short.")
        if len(value) > 5000:
            raise serializers.ValidationError("Please keep the message under 5000 characters.")
        return value

    def validate(self, attrs):
        if attrs.get("company"):
            raise serializers.ValidationError("Spam detected.")
        attrs.pop("company", None)
        return attrs
