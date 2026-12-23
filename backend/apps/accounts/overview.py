from django.contrib.auth import get_user_model
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.contact.models import ContactMessage
from apps.core.models import SiteSection, SocialLink
from apps.portfolio.models import Achievement, Experience, Skill
from apps.projects.models import Project

from .permissions import IsOwner
from .serializers import OwnerSerializer


class OverviewView(APIView):
    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request):
        projects = Project.objects.all()
        recent_projects = projects.order_by("-updated_at")[:5]
        messages = ContactMessage.objects.all()
        return Response(
            {
                "owner": OwnerSerializer(request.user).data,
                "counts": {
                    "projects": projects.count(),
                    "published_projects": projects.filter(published=True).count(),
                    "draft_projects": projects.filter(published=False).count(),
                    "featured_projects": projects.filter(featured=True).count(),
                    "skills": Skill.objects.count(),
                    "experience": Experience.objects.count(),
                    "achievements": Achievement.objects.count(),
                    "social_links": SocialLink.objects.count(),
                    "sections": SiteSection.objects.count(),
                    "messages": messages.count(),
                    "unread_messages": messages.filter(is_read=False).count(),
                },
                "recent_projects": [
                    {
                        "id": project.id,
                        "name": project.name,
                        "slug": project.slug,
                        "published": project.published,
                        "updated_at": project.updated_at,
                    }
                    for project in recent_projects
                ],
                "recent_messages": [
                    {
                        "id": message.id,
                        "name": message.name,
                        "subject": message.subject,
                        "is_read": message.is_read,
                        "created_at": message.created_at,
                    }
                    for message in messages.order_by("-created_at")[:5]
                ],
            }
        )
