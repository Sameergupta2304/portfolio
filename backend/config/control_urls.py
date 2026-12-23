from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.accounts.overview import OverviewView
from apps.contact.views import ContactMessageViewSet
from apps.core.views import (
    InterestControlViewSet,
    SectionControlViewSet,
    SettingsControlView,
    SocialLinkControlViewSet,
)
from apps.profile.views import (
    OrganizationControlView,
    OrganizationImageControlViewSet,
    ProfileControlView,
)
from apps.portfolio.views import (
    AchievementControlViewSet,
    ExperienceControlViewSet,
    SkillCategoryControlViewSet,
    SkillControlViewSet,
)
from apps.projects.views import ProjectControlViewSet, ProjectImageControlViewSet

router = DefaultRouter()
router.register("control/projects", ProjectControlViewSet, basename="control-projects")
router.register("control/project-images", ProjectImageControlViewSet, basename="control-project-images")
router.register("control/skill-categories", SkillCategoryControlViewSet, basename="control-skill-categories")
router.register("control/skills", SkillControlViewSet, basename="control-skills")
router.register("control/experience", ExperienceControlViewSet, basename="control-experience")
router.register("control/achievements", AchievementControlViewSet, basename="control-achievements")
router.register("control/interests", InterestControlViewSet, basename="control-interests")
router.register("control/social-links", SocialLinkControlViewSet, basename="control-social-links")
router.register("control/sections", SectionControlViewSet, basename="control-sections")
router.register("control/messages", ContactMessageViewSet, basename="control-messages")
router.register(
    "control/organization-images",
    OrganizationImageControlViewSet,
    basename="control-organization-images",
)

urlpatterns = [
    path("control/overview/", OverviewView.as_view(), name="control-overview"),
    path("control/profile/", ProfileControlView.as_view(), name="control-profile"),
    path("control/organization/", OrganizationControlView.as_view(), name="control-organization"),
    path("control/settings/", SettingsControlView.as_view(), name="control-settings"),
    path("", include(router.urls)),
]
