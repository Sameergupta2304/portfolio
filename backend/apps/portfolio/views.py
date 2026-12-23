from rest_framework import generics, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.accounts.permissions import IsOwner

from .models import Achievement, Experience, Skill, SkillCategory
from .serializers import (
    AchievementSerializer,
    ExperienceSerializer,
    SkillCategorySerializer,
    SkillSerializer,
)


class SkillListView(generics.ListAPIView):
    serializer_class = SkillCategorySerializer
    pagination_class = None
    queryset = SkillCategory.objects.prefetch_related("skills")


class ExperienceListView(generics.ListAPIView):
    serializer_class = ExperienceSerializer
    pagination_class = None
    queryset = Experience.objects.all()


class AchievementListView(generics.ListAPIView):
    serializer_class = AchievementSerializer
    pagination_class = None
    queryset = Achievement.objects.all()


class SkillCategoryControlViewSet(viewsets.ModelViewSet):
    queryset = SkillCategory.objects.prefetch_related("skills")
    serializer_class = SkillCategorySerializer
    permission_classes = [IsOwner]
    pagination_class = None


class SkillControlViewSet(viewsets.ModelViewSet):
    queryset = Skill.objects.select_related("category")
    serializer_class = SkillSerializer
    permission_classes = [IsOwner]
    pagination_class = None


class ExperienceControlViewSet(viewsets.ModelViewSet):
    queryset = Experience.objects.all()
    serializer_class = ExperienceSerializer
    permission_classes = [IsOwner]
    pagination_class = None


class AchievementControlViewSet(viewsets.ModelViewSet):
    queryset = Achievement.objects.all()
    serializer_class = AchievementSerializer
    permission_classes = [IsOwner]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
