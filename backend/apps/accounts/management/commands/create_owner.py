import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create or update the single owner account used by the /control dashboard."

    def add_arguments(self, parser):
        parser.add_argument("--username", default=os.environ.get("OWNER_USERNAME", "sameer"))
        parser.add_argument("--email", default=os.environ.get("OWNER_EMAIL"))
        parser.add_argument("--password", default=os.environ.get("OWNER_PASSWORD"))

    def handle(self, *args, **options):
        username = options["username"]
        email = options["email"]
        password = options["password"]

        if not email or not password:
            raise CommandError(
                "Provide --email and --password (or OWNER_EMAIL / OWNER_PASSWORD env vars)."
            )
        if len(password) < 10:
            raise CommandError("Choose a password with at least 10 characters.")

        User = get_user_model()
        user, created = User.objects.get_or_create(
            username=username,
            defaults={"email": email},
        )
        user.email = email
        user.is_staff = True
        user.is_superuser = True
        user.is_active = True
        user.set_password(password)
        user.save()

        action = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f"{action} owner account '{username}'."))
