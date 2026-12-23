from django.urls import include, path

from apps.contact.views import ContactCreateView
from apps.core.views import (
    HealthView,
    InterestListView,
    SectionListView,
    SettingsView,
    SocialLinkListView,
)
from apps.profile.views import OrganizationView, ProfileView
from apps.portfolio.views import AchievementListView, ExperienceListView, SkillListView
from apps.projects.views import ProjectViewSet

from .auth_urls import urlpatterns as auth_patterns
from .control_urls import urlpatterns as control_patterns

urlpatterns = [
    path("", include((auth_patterns, "auth"))),
    path("", include((control_patterns, "control"))),
    path("health/", HealthView.as_view(), name="health"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("organization/", OrganizationView.as_view(), name="organization"),
    path("settings/", SettingsView.as_view(), name="settings"),
    path("sections/", SectionListView.as_view(), name="sections"),
    path("social-links/", SocialLinkListView.as_view(), name="social-links"),
    path("interests/", InterestListView.as_view(), name="interests"),
    path("skills/", SkillListView.as_view(), name="skills"),
    path("experience/", ExperienceListView.as_view(), name="experience"),
    path("achievements/", AchievementListView.as_view(), name="achievements"),
    path("projects/", ProjectViewSet.as_view({"get": "list"}), name="project-list"),
    path(
        "projects/<slug:slug>/",
        ProjectViewSet.as_view({"get": "retrieve"}),
        name="project-detail",
    ),
    path("contact/", ContactCreateView.as_view(), name="contact"),
]
