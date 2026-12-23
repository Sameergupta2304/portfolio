from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APIClient, APITestCase

from apps.contact.models import ContactMessage
from apps.core.models import SiteSection, SiteSettings, SocialLink
from apps.portfolio.models import Skill, SkillCategory
from apps.profile.models import Organization, SiteProfile
from apps.projects.models import Project

# 1x1 transparent GIF
TINY_GIF = (
    b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!"
    b"\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00"
    b"\x00\x02\x02D\x01\x00;"
)

API = "/api/v1"


def make_image(name="cover.gif"):
    return SimpleUploadedFile(name, TINY_GIF, content_type="image/gif")


class BaseAPITest(APITestCase):
    def setUp(self):
        cache.clear()
        self.owner = get_user_model().objects.create_user(
            username="owner",
            email="owner@example.com",
            password="correct-horse-battery",
            is_staff=True,
        )
        self.client = APIClient()
        SiteProfile.load()
        SiteSettings.load()

    def login(self):
        self.client.force_login(self.owner)


class PublicContentTests(BaseAPITest):
    def test_health_endpoint(self):
        response = self.client.get(f"{API}/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "ok")

    def test_profile_endpoint(self):
        response = self.client.get(f"{API}/profile/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("name", response.data)
        self.assertIn("roles", response.data)

    def test_settings_endpoint(self):
        response = self.client.get(f"{API}/settings/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("site_title", response.data)

    def test_hidden_sections_and_socials_are_not_public(self):
        SiteSection.objects.create(key="secret", visible=False)
        SiteSection.objects.create(key="shown", visible=True)
        SocialLink.objects.create(
            platform="hidden", url="https://example.com", visible=False
        )
        SocialLink.objects.create(
            platform="shown", url="https://example.com", visible=True
        )
        sections = self.client.get(f"{API}/sections/").data
        socials = self.client.get(f"{API}/social-links/").data
        self.assertEqual([s["key"] for s in sections], ["shown"])
        self.assertEqual([s["platform"] for s in socials], ["shown"])


class ProjectAPITests(BaseAPITest):
    def setUp(self):
        super().setUp()
        self.published = Project.objects.create(
            name="Published Project", published=True, tech=["React"]
        )
        self.draft = Project.objects.create(name="Draft Project", published=False)

    def test_list_only_returns_published(self):
        response = self.client.get(f"{API}/projects/")
        self.assertEqual(response.status_code, 200)
        names = [item["name"] for item in response.data["results"]]
        self.assertEqual(names, ["Published Project"])
        self.assertIn("count", response.data)

    def test_detail_by_slug(self):
        response = self.client.get(f"{API}/projects/{self.published.slug}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "Published Project")

    def test_draft_detail_is_private(self):
        response = self.client.get(f"{API}/projects/{self.draft.slug}/")
        self.assertEqual(response.status_code, 404)

    def test_slug_is_generated_and_unique(self):
        first = Project.objects.create(name="Same Name")
        second = Project.objects.create(name="Same Name")
        self.assertEqual(first.slug, "same-name")
        self.assertEqual(second.slug, "same-name-2")

    def test_public_responses_never_expose_repository_data(self):
        project = Project.objects.create(
            name="Repo Project",
            published=True,
            github_url="https://github.com/example/repo",
            extra_links=[
                {"label": "Source", "url": "https://github.com/example/repo"},
                {"label": "Mirror", "url": "https://gitlab.com/example/repo"},
                {"label": "Case study", "url": "https://example.com/case"},
            ],
        )

        listing = self.client.get(f"{API}/projects/")
        self.assertNotIn("github_url", listing.data["results"][0])

        detail = self.client.get(f"{API}/projects/{project.slug}/")
        self.assertNotIn("github_url", detail.data)
        self.assertEqual(
            [link["label"] for link in detail.data["extra_links"]], ["Case study"]
        )

        self.login()
        control = self.client.get(f"{API}/control/projects/{project.id}/")
        self.assertEqual(control.data["github_url"], "https://github.com/example/repo")
        self.assertEqual(len(control.data["extra_links"]), 3)


class SkillAPITests(BaseAPITest):
    def test_skills_nested_by_category(self):
        category = SkillCategory.objects.create(name="Frontend")
        Skill.objects.create(category=category, name="React")
        response = self.client.get(f"{API}/skills/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["skills"][0]["name"], "React")


class OrganizationAPITests(BaseAPITest):
    def test_public_hides_draft_projects_control_shows_all(self):
        organization = Organization.load()
        organization.name = "Test Organisation"
        organization.save()
        live = Project.objects.create(name="Live Project", published=True)
        draft = Project.objects.create(name="Draft Project", published=False)
        organization.projects.set([live, draft])

        public = self.client.get(f"{API}/organization/")
        self.assertEqual(public.status_code, 200)
        self.assertEqual([p["name"] for p in public.data["projects"]], ["Live Project"])

        self.login()
        control = self.client.get(f"{API}/control/organization/")
        self.assertEqual(control.status_code, 200)
        self.assertEqual(len(control.data["projects"]), 2)

    def test_owner_can_link_projects(self):
        self.login()
        project = Project.objects.create(name="Linked", published=True)
        response = self.client.patch(
            f"{API}/control/organization/",
            {"name": "Org", "project_ids": [project.id]},
            format="json",
        )
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(Organization.load().projects.count(), 1)


class ContactAPITests(BaseAPITest):
    payload = {
        "name": "Visitor",
        "email": "visitor@example.com",
        "subject": "Hello there",
        "message": "I would like to work with you on a project.",
    }

    def test_valid_message_is_saved(self):
        response = self.client.post(f"{API}/contact/", self.payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_honeypot_is_rejected(self):
        payload = {**self.payload, "company": "spam bot"}
        response = self.client.post(f"{API}/contact/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_invalid_email_is_rejected(self):
        payload = {**self.payload, "email": "not-an-email"}
        response = self.client.post(f"{API}/contact/", payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_short_message_is_rejected(self):
        payload = {**self.payload, "message": "hi"}
        response = self.client.post(f"{API}/contact/", payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_contact_is_rate_limited(self):
        for _ in range(5):
            response = self.client.post(f"{API}/contact/", self.payload, format="json")
            self.assertEqual(response.status_code, 201)
        response = self.client.post(f"{API}/contact/", self.payload, format="json")
        self.assertEqual(response.status_code, 429)


class AuthTests(BaseAPITest):
    def test_control_requires_authentication(self):
        response = self.client.get(f"{API}/control/projects/")
        self.assertIn(response.status_code, (401, 403))

    def test_login_with_email_and_session(self):
        response = self.client.post(
            f"{API}/auth/login/",
            {"email": "owner@example.com", "password": "correct-horse-battery"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "owner@example.com")
        me = self.client.get(f"{API}/auth/me/")
        self.assertEqual(me.status_code, 200)

    def test_login_rejects_non_staff(self):
        get_user_model().objects.create_user(
            username="visitor", email="visitor@example.com", password="visitor-password"
        )
        response = self.client.post(
            f"{API}/auth/login/",
            {"email": "visitor@example.com", "password": "visitor-password"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_logout(self):
        self.login()
        response = self.client.post(f"{API}/auth/logout/")
        self.assertEqual(response.status_code, 204)
        self.assertIn(self.client.get(f"{API}/auth/me/").status_code, (401, 403))

    def test_csrf_is_enforced_for_session_requests(self):
        client = APIClient(enforce_csrf_checks=True)
        client.force_login(self.owner)
        blocked = client.post(
            f"{API}/control/skills/", {"category": 1, "name": "X"}, format="json"
        )
        self.assertEqual(blocked.status_code, 403)

        token_response = client.get(f"{API}/auth/csrf/")
        token = token_response.cookies["csrftoken"].value
        category = SkillCategory.objects.create(name="Frontend")
        allowed = client.post(
            f"{API}/control/skills/",
            {"category": category.id, "name": "X"},
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(allowed.status_code, 201)


class ControlAPIISOwnerTests(BaseAPITest):
    def setUp(self):
        super().setUp()
        self.login()

    def test_owner_can_manage_projects(self):
        create = self.client.post(
            f"{API}/control/projects/",
            {
                "name": "New Project",
                "short_description": "A new idea",
                "tech": ["Django"],
                "published": False,
                "order": 1,
            },
            format="json",
        )
        self.assertEqual(create.status_code, 201, create.data)
        project_id = create.data["id"]

        update = self.client.patch(
            f"{API}/control/projects/{project_id}/",
            {"published": True, "live_url": "https://example.com"},
            format="json",
        )
        self.assertEqual(update.status_code, 200)
        self.assertTrue(Project.objects.get(pk=project_id).published)

        public = self.client.get(f"{API}/projects/")
        self.assertEqual(public.data["count"], 1)

        delete = self.client.delete(f"{API}/control/projects/{project_id}/")
        self.assertEqual(delete.status_code, 204)

    def test_owner_can_upload_project_cover(self):
        response = self.client.post(
            f"{API}/control/projects/",
            {"name": "With Image", "cover_image": make_image()},
            format="multipart",
        )
        self.assertEqual(response.status_code, 201, response.data)
        self.assertTrue(response.data["cover_image"].endswith(".gif"))

    def test_owner_can_edit_profile_singleton(self):
        response = self.client.patch(
            f"{API}/control/profile/",
            {"name": "Updated Name", "roles": ["Designer", "Developer"]},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        profile = SiteProfile.load()
        self.assertEqual(profile.name, "Updated Name")
        self.assertEqual(profile.roles, ["Designer", "Developer"])

    def test_resume_must_be_pdf(self):
        resume = SimpleUploadedFile(
            "resume.txt", b"not a pdf", content_type="text/plain"
        )
        response = self.client.patch(
            f"{API}/control/profile/", {"resume": resume}, format="multipart"
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("resume", response.data)

    def test_owner_can_read_messages_only_when_authenticated(self):
        ContactMessage.objects.create(
            name="A", email="a@example.com", subject="S", message="M"
        )
        self.client.logout()
        self.assertIn(
            self.client.get(f"{API}/control/messages/").status_code, (401, 403)
        )
        self.login()
        response = self.client.get(f"{API}/control/messages/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["results"][0]["name"], "A")

    def test_overview_returns_real_counts(self):
        Project.objects.create(name="One", published=True)
        Project.objects.create(name="Two", published=False)
        response = self.client.get(f"{API}/control/overview/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["counts"]["projects"], 2)
        self.assertEqual(response.data["counts"]["published_projects"], 1)
        self.assertEqual(response.data["counts"]["draft_projects"], 1)
