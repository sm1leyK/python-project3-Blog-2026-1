"""Set up the course demo locally, without resetting any existing credentials."""
import secrets

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db import transaction

from .seed_blog import AUTHORS, DEMO_TAGS, import_plan


class Command(BaseCommand):
    help = "Migrate, create two demo users and import missing posts."
    requires_system_checks = []

    def handle(self, *args, **options):
        call_command("migrate", interactive=False, verbosity=0)
        User = get_user_model()
        # Reuse an existing author when possible; never reset a password.
        writer = next((n for n in AUTHORS if User.objects.filter(username=n).exists()), "sm1ley")
        credentials = []
        # Keep account creation and missing-post import in one database transaction.
        with transaction.atomic():
            pending = import_plan()
            for name in (writer, "demo-reader"):
                if User.objects.filter(username=name).exists():
                    credentials.append((name, "existing account, password unchanged"))
                else:
                    password = secrets.token_urlsafe(12)
                    User.objects.create_user(username=name, password=password)
                    credentials.append((name, password))
            if pending:
                from blogs.models import BlogPost
                for title, text, cover in pending:
                    BlogPost.objects.create(
                        owner=User.objects.get(username=writer), title=title, text=text,
                        cover=cover, tags=DEMO_TAGS[cover], category="Projects" if cover == 6 else "Thoughts",
                    )
        for name, info in credentials:
            self.stdout.write(f"{name}  {info}")
        self.stdout.write(f"Imported {len(pending)} posts. Save new passwords privately.")
        self.stdout.write("Run python manage.py runserver and visit http://127.0.0.1:8000/")
