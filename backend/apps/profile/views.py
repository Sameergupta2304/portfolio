from rest_framework import generics, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.accounts.permissions import IsOwner

from .models import Organization, OrganizationImage, SiteProfile
from .serializers import (
    OrganizationImageSerializer,
    OrganizationSerializer,
    SiteProfileSerializer,
)

CONTROL_PARSERS = [MultiPartParser, FormParser, JSONParser]


class ProfileView(generics.RetrieveAPIView):
    serializer_class = SiteProfileSerializer

    def get_object(self):
        return SiteProfile.load()


class OrganizationView(generics.RetrieveAPIView):
    serializer_class = OrganizationSerializer

    def get_object(self):
        return Organization.load()


class ProfileControlView(generics.RetrieveUpdateAPIView):
    serializer_class = SiteProfileSerializer
    permission_classes = [IsOwner]
    parser_classes = CONTROL_PARSERS

    def get_object(self):
        return SiteProfile.load()


class OrganizationControlView(generics.RetrieveUpdateAPIView):
    serializer_class = OrganizationSerializer
    permission_classes = [IsOwner]
    parser_classes = CONTROL_PARSERS

    def get_object(self):
        return Organization.load()

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["include_unpublished_projects"] = True
        return context


class OrganizationImageControlViewSet(viewsets.ModelViewSet):
    queryset = OrganizationImage.objects.all()
    serializer_class = OrganizationImageSerializer
    permission_classes = [IsOwner]
    parser_classes = CONTROL_PARSERS
    pagination_class = None
