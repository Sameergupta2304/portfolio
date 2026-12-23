from rest_framework import serializers

from .models import Achievement, Experience, Skill, SkillCategory


class SkillSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Skill
        fields = ["id", "category", "category_name", "name", "order"]
        read_only_fields = ["id"]


class SkillCategorySerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)

    class Meta:
        model = SkillCategory
        fields = ["id", "name", "order", "skills"]
        read_only_fields = ["id"]


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = [
            "id",
            "position",
            "organization",
            "description",
            "start_date",
            "end_date",
            "is_current",
            "link",
            "order",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]


class AchievementSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Achievement
        fields = [
            "id",
            "title",
            "description",
            "date",
            "category",
            "image",
            "reference_url",
            "order",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]
