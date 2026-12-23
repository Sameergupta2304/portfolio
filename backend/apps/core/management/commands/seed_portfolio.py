from django.core.management.base import BaseCommand
from django.db import transaction

from apps.core.models import SiteSection, SiteSettings, SocialLink
from apps.portfolio.models import Skill, SkillCategory
from apps.profile.models import Organization, SiteProfile
from apps.projects.models import Project


class Command(BaseCommand):
    help = (
        "Seed the CMS with the content that genuinely existed in the previous portfolio. "
        "Idempotent and non-destructive: existing dashboard edits are never overwritten."
    )

    @transaction.atomic
    def handle(self, *args, **options):
        self.seed_profile()
        self.seed_settings()
        self.seed_social_links()
        self.seed_sections()
        self.seed_projects()
        self.seed_skills()
        # Organisation, experience, achievements and interests are intentionally
        # left empty: no verified information was provided for them.
        Organization.load()
        self.stdout.write(self.style.SUCCESS("Portfolio seed complete."))

    def seed_profile(self):
        profile, created = SiteProfile.objects.get_or_create(
            pk=1,
            defaults={
                "name": "Sameer Gupta",
                "positioning": "Developer. Builder. Creative Thinker.",
                "roles": [
                    "Full-Stack Developer",
                    "AI/ML Enthusiast",
                    "Creative Technologist",
                    "Digital Product Builder",
                ],
                "intro": (
                    "I build thoughtful digital products, explore emerging technologies "
                    "and transform ideas into meaningful digital experiences."
                ),
                "about_heading": "Engineering-minded, design-led.",
                "about_text": (
                    "I'm Sameer, a B.Tech CSE (AI & DS) student who enjoys turning "
                    "ideas into useful digital products.\n\n"
                    "My work combines frontend development, backend engineering and an "
                    "interest in emerging technologies.\n\n"
                    "I care about clean interfaces, maintainable code and understanding "
                    "how things work behind the scenes."
                ),
                "philosophy": "Good design makes technology feel effortless.",
                "education": "B.Tech in Computer Science & Engineering (AI & Data Science)",
                "photo_alt": "Portrait of Sameer Gupta",
            },
        )
        if created:
            self.stdout.write("  + profile")
        else:
            self.stdout.write("  = profile (kept existing)")

    def seed_settings(self):
        settings_obj, created = SiteSettings.objects.get_or_create(
            pk=1,
            defaults={
                "site_title": "Sameer Gupta - Developer, Builder, Creative Thinker",
                "meta_description": (
                    "Sameer Gupta is a full-stack developer and B.Tech CSE (AI & DS) student "
                    "building thoughtful, responsive digital experiences with React and Django."
                ),
                "contact_email": "sameerguptaa00@gmail.com",
                "availability": "Open to frontend opportunities and meaningful collaborations.",
                "footer_note": "Designed and built with care.",
            },
        )
        if created:
            self.stdout.write("  + settings")
        else:
            self.stdout.write("  = settings (kept existing)")

    def seed_social_links(self):
        links = [
            ("github", "GitHub", "https://github.com/Sameergupta2304", 0),
            (
                "linkedin",
                "LinkedIn",
                "https://www.linkedin.com/in/sameer-gupta-0a3567333/",
                1,
            ),
        ]
        for platform, label, url, order in links:
            _, created = SocialLink.objects.get_or_create(
                platform=platform,
                defaults={"label": label, "url": url, "order": order},
            )
            if created:
                self.stdout.write(f"  + social link: {platform}")

    def seed_sections(self):
        sections = [
            (
                "hero",
                "",
                "",
                "",
                0,
            ),
            (
                "about",
                "01 - About",
                "A developer's eye, a designer's intent.",
                "Curious by nature. Driven by building.",
                1,
            ),
            (
                "organization",
                "02 - Organisation",
                "Where I contribute.",
                "",
                2,
            ),
            (
                "projects",
                "03 - Selected Work",
                "Projects with a point of view.",
                "A small, honest collection of things I have designed and built.",
                3,
            ),
            (
                "skills",
                "04 - Toolkit",
                "Tools I reach for.",
                "The stack is intentional - chosen for clarity, not for volume.",
                4,
            ),
            (
                "experience",
                "05 - Experience",
                "A working timeline.",
                "",
                5,
            ),
            (
                "achievements",
                "06 - Recognition",
                "Milestones worth noting.",
                "",
                6,
            ),
            (
                "interests",
                "07 - Beyond Code",
                "What keeps me curious.",
                "",
                7,
            ),
            (
                "contact",
                "08 - Contact",
                "Let's make something considered.",
                "Open to frontend and full-stack opportunities, collaborations and good conversations.",
                8,
            ),
        ]
        for key, eyebrow, title, description, order in sections:
            _, created = SiteSection.objects.get_or_create(
                key=key,
                defaults={
                    "eyebrow": eyebrow,
                    "title": title,
                    "description": description,
                    "order": order,
                },
            )
            if created:
                self.stdout.write(f"  + section: {key}")

    def seed_projects(self):
        projects = [
            {
                "name": "Portfolio Website",
                "short_description": (
                    "A personal portfolio built to present work clearly across devices."
                ),
                "description": (
                    "Problem: present personal work and skills in a clear, professional format "
                    "that feels minimal, readable and responsive across screen sizes.\n\n"
                    "Approach: designed and developed a personal portfolio with React and "
                    "Tailwind CSS, with a strong focus on readability, structure and responsive "
                    "layout."
                ),
                "category": "Web",
                "tech": ["React", "Tailwind CSS"],
                "live_url": "https://portfolio-psi-gray-nha4jb078g.vercel.app/",
                "github_url": "https://github.com/Sameergupta2304/portfolio.git",
                "featured": True,
                "published": True,
                "order": 0,
            },
            {
                "name": "Furniture E-commerce Platform",
                "short_description": (
                    "A modern e-commerce storefront for furniture with a responsive interface."
                ),
                "description": (
                    "Problem: design and develop a fully functional e-commerce website with a "
                    "modern UI and a seamless user experience.\n\n"
                    "Approach: used React and Tailwind CSS to create a responsive, visually "
                    "appealing interface that stays smooth across devices, backed by Node.js "
                    "and MongoDB."
                ),
                "category": "E-commerce",
                "tech": ["React", "Tailwind CSS", "Node.js", "MongoDB"],
                "featured": True,
                "published": True,
                "order": 1,
            },
            {
                "name": "Balaji Kirana Store",
                "short_description": "",
                "description": "",
                "category": "",
                "tech": [],
                "featured": False,
                "published": False,
                "order": 2,
            },
            {
                "name": "CertiChain",
                "short_description": "",
                "description": "",
                "category": "",
                "tech": [],
                "featured": False,
                "published": False,
                "order": 3,
            },
        ]
        for data in projects:
            existing = Project.objects.filter(name=data["name"]).first()
            if existing:
                self.stdout.write(f"  = project: {data['name']} (kept existing)")
                continue
            Project.objects.create(**data)
            self.stdout.write(f"  + project: {data['name']}")

    def seed_skills(self):
        groups = {
            "Frontend": ["HTML", "CSS", "JavaScript", "React", "Tailwind CSS"],
            "Backend": ["Python", "Django", "Flask"],
            "Databases": ["MySQL", "MongoDB", "Supabase"],
            "Tools": ["Git", "GitHub", "Vercel", "VS Code"],
        }
        for index, (name, skills) in enumerate(groups.items()):
            category, created = SkillCategory.objects.get_or_create(
                name=name, defaults={"order": index}
            )
            if created:
                self.stdout.write(f"  + skill category: {name}")
            for order, skill in enumerate(skills):
                _, created = Skill.objects.get_or_create(
                    category=category, name=skill, defaults={"order": order}
                )
                if created:
                    self.stdout.write(f"    + skill: {skill}")
