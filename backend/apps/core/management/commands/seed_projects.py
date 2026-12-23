from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.projects.models import Project, ProjectImage

# Verified against the live deployments and, where public, the GitHub repositories.
# Update with: python manage.py seed_projects --update
PROJECTS = [
    {
        "slug": "sistec-no-dues-management-system",
        "aliases": ["SISTec No-Dues Management System"],
        "name": "SISTec No-Dues Management System",
        "short_description": (
            "A departmental academic clearance platform that digitizes and organizes "
            "the college No-Dues process."
        ),
        "description": (
            "A departmental academic clearance management platform developed to digitize "
            "and organize the No-Dues process."
        ),
        "category": "Education / Full-stack Application",
        # No public repository, so no repository-derived technologies are claimed.
        "tech": [],
        "live_url": "https://no-dues-management-system.onrender.com/login",
        "github_url": "",
        "featured": True,
        "published": True,
        "order": 0,
        "cover": "projects/covers/no-dues-desktop.webp",
        "mobile": "projects/gallery/no-dues-mobile.webp",
    },
    {
        "slug": "grow-up-gym-fitness",
        "aliases": ["GROW UP - Gym & Fitness Website"],
        "name": "GROW UP - Gym & Fitness Website",
        "short_description": (
            "A premium gym and fitness club website with bold branding, modern "
            "presentation and responsive layouts."
        ),
        "description": (
            "A premium gym website with fitness-focused branding, modern presentation and "
            "responsive layouts.\n\n"
            "Built as a React and TypeScript frontend on Vite with Tailwind CSS, backed by "
            "a Django REST Framework API."
        ),
        "category": "Business Website / Web Development",
        "tech": [
            "React",
            "TypeScript",
            "Vite",
            "Tailwind CSS",
            "Django",
            "Django REST Framework",
            "PostgreSQL",
        ],
        "live_url": "https://gym-web-blond-nine.vercel.app/",
        "github_url": "https://github.com/Sameergupta2304/gym-web",
        "featured": True,
        "published": True,
        "order": 1,
        "cover": "projects/covers/grow-up-gym-desktop.webp",
        "mobile": "projects/gallery/grow-up-gym-mobile.webp",
    },
    {
        "slug": "mobile-store-ecommerce",
        "aliases": ["Mobile Store E-commerce Website"],
        "name": "Mobile Store E-commerce Website",
        "short_description": (
            "A modern mobile store for phones, accessories and repairs, with a "
            "considered, product-first layout."
        ),
        "description": (
            "A dedicated online mobile store showcasing a digital shopping experience for "
            "mobile devices.\n\n"
            "Built with React and TypeScript on Vite, with Framer Motion powering the "
            "interface motion."
        ),
        "category": "E-commerce / Web Development",
        "tech": ["React", "TypeScript", "Vite", "Framer Motion"],
        "live_url": "https://mobile-web-nu-pink.vercel.app/",
        "github_url": "https://github.com/Sameergupta2304/mobile-web",
        "featured": True,
        "published": True,
        "order": 2,
        "cover": "projects/covers/mobile-store-desktop.webp",
        "mobile": "projects/gallery/mobile-store-mobile.webp",
    },
    {
        "slug": "furniture-e-commerce",
        "aliases": ["furniture-e-commerce-platform", "Furniture E-commerce Platform"],
        "name": "Furniture E-commerce Website",
        "short_description": (
            "A furniture and home-interior showcase with a cinematic hero, project "
            "slider and service sections."
        ),
        "description": (
            "A furniture-focused online showcase for a home-interior and remodeling brand, "
            "with a cinematic hero, a featured-project slider and service sections.\n\n"
            "Built with HTML, CSS and vanilla JavaScript."
        ),
        "category": "E-commerce / Web Development",
        "tech": ["HTML", "CSS", "JavaScript"],
        "live_url": "https://furniture-e-commerce-eight-pi.vercel.app/",
        "github_url": "https://github.com/Sameergupta2304/Furniture-E-commerce",
        "featured": True,
        "published": True,
        "order": 3,
        "cover": "projects/covers/furniture-ecommerce-desktop.webp",
        "mobile": "projects/gallery/furniture-ecommerce-mobile.webp",
    },
    {
        "slug": "balaji-kirana-store",
        "aliases": ["Balaji Kirana Store"],
        "name": "Balaji Kirana Store",
        "short_description": (
            "A live neighbourhood grocery storefront with product catalogues, store "
            "information and contact options."
        ),
        "description": (
            "A live digital storefront developed for a neighbourhood grocery business, "
            "featuring product catalogues, store information and customer contact "
            "options.\n\n"
            "Built with Django templates, a custom responsive stylesheet and object-stored "
            "product imagery."
        ),
        "category": "Business Website / Web Development",
        "tech": ["Django", "Python", "HTML", "CSS", "JavaScript"],
        "live_url": "https://www.balajikiranastore.in/",
        "github_url": "https://github.com/Sameergupta2304/balaji-kirana-store",
        "featured": True,
        "published": True,
        "order": 4,
        "cover": "projects/covers/balaji-kirana-desktop.webp",
        "mobile": "projects/gallery/balaji-kirana-mobile.webp",
    },
]


class Command(BaseCommand):
    help = (
        "Seed the five verified portfolio projects without creating duplicates. "
        "Existing records are matched by slug or alias; fields are only refreshed with --update."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--update",
            action="store_true",
            help="Refresh fields and images of existing records (overwrites dashboard edits).",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        update = options["update"]
        media_root = Path(settings.MEDIA_ROOT)

        for data in PROJECTS:
            fields = {key: value for key, value in data.items() if key not in {"aliases", "cover", "mobile"}}
            project = Project.objects.filter(slug=data["slug"]).first()
            if project is None:
                for alias in data["aliases"]:
                    project = (
                        Project.objects.filter(slug=alias).first()
                        or Project.objects.filter(name=alias).first()
                    )
                    if project is not None:
                        break

            if project is None:
                project = Project.objects.create(**fields)
                self.stdout.write(self.style.SUCCESS(f"  + project: {project.name}"))
            elif update:
                for key, value in fields.items():
                    setattr(project, key, value)
                project.save()
                self.stdout.write(f"  = project: {project.name} (updated)")
            else:
                self.stdout.write(f"  = project: {project.name} (kept existing)")
                continue

            cover = data.get("cover")
            if cover and (media_root / cover).exists():
                project.cover_image = cover
                project.save(update_fields=["cover_image", "updated_at"] if hasattr(project, "updated_at") else ["cover_image"])

            mobile = data.get("mobile")
            if mobile and (media_root / mobile).exists():
                ProjectImage.objects.get_or_create(
                    project=project,
                    image=mobile,
                    defaults={"caption": "Mobile homepage", "order": 0},
                )

        if update:
            Project.objects.filter(slug="portfolio-website").update(order=5, featured=False)
            Project.objects.filter(slug="certichain").update(order=6)

        self.stdout.write(self.style.SUCCESS("Project seed complete."))
