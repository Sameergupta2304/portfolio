from rest_framework import viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.accounts.permissions import IsOwner

from .models import Project, ProjectImage
from .serializers import (
    ProjectDetailSerializer,
    ProjectImageSerializer,
    ProjectListSerializer,
    PublicProjectDetailSerializer,
)


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    """Public, published-only project endpoints (list + detail by slug)."""

    lookup_field = "slug"
    queryset = Project.objects.filter(published=True).prefetch_related("images")

    def get_serializer_class(self):
        if self.action == "retrieve":
            return PublicProjectDetailSerializer
        return ProjectListSerializer


class ProjectControlViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.prefetch_related("images")
    serializer_class = ProjectDetailSerializer
    permission_classes = [IsOwner]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get("status")
        if status == "published":
            queryset = queryset.filter(published=True)
        elif status == "draft":
            queryset = queryset.filter(published=False)
        if self.request.query_params.get("featured") in {"1", "true"}:
            queryset = queryset.filter(featured=True)
        search = self.request.query_params.get("q")
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset


class ProjectImageControlViewSet(viewsets.ModelViewSet):
    queryset = ProjectImage.objects.all()
    serializer_class = ProjectImageSerializer
    permission_classes = [IsOwner]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None

    def get_queryset(self):
        queryset = super().get_queryset()
        project = self.request.query_params.get("project")
        if project:
            queryset = queryset.filter(project_id=project)
        return queryset
