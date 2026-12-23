from rest_framework import generics, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOwner

from .models import Interest, SiteSection, SiteSettings, SocialLink
from .serializers import (
    InterestSerializer,
    SiteSectionSerializer,
    SiteSettingsSerializer,
    SocialLinkSerializer,
)


class HealthView(APIView):
    def get(self, request):
        return Response({"status": "ok"})


class SettingsView(generics.RetrieveAPIView):
    serializer_class = SiteSettingsSerializer

    def get_object(self):
        return SiteSettings.load()


class SectionListView(generics.ListAPIView):
    serializer_class = SiteSectionSerializer
    pagination_class = None
    queryset = SiteSection.objects.filter(visible=True)


class SocialLinkListView(generics.ListAPIView):
    serializer_class = SocialLinkSerializer
    pagination_class = None
    queryset = SocialLink.objects.filter(visible=True)


class InterestListView(generics.ListAPIView):
    serializer_class = InterestSerializer
    pagination_class = None
    queryset = Interest.objects.all()


class SettingsControlView(generics.RetrieveUpdateAPIView):
    serializer_class = SiteSettingsSerializer
    permission_classes = [IsOwner]

    def get_object(self):
        return SiteSettings.load()


class SectionControlViewSet(viewsets.ModelViewSet):
    queryset = SiteSection.objects.all()
    serializer_class = SiteSectionSerializer
    permission_classes = [IsOwner]
    pagination_class = None


class SocialLinkControlViewSet(viewsets.ModelViewSet):
    queryset = SocialLink.objects.all()
    serializer_class = SocialLinkSerializer
    permission_classes = [IsOwner]
    pagination_class = None


class InterestControlViewSet(viewsets.ModelViewSet):
    queryset = Interest.objects.all()
    serializer_class = InterestSerializer
    permission_classes = [IsOwner]
    pagination_class = None
