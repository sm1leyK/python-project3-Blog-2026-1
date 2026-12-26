from io import StringIO
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase

from .management.commands.seed_blog import POSTS
from .models import BlogPost


class SeedBlogTests(TestCase):
    def run_seed(self, *args):
        out = StringIO()
        with patch("blogs.management.commands.seed_blog.backup_database", return_value="/tmp/test-backup") as backup:
            call_command("seed_blog", *args, stdout=out)
        return out.getvalue(), backup

    def test_preview_does_not_write(self):
        output, backup = self.run_seed()
        self.assertIn("Preview only", output)
        self.assertFalse(BlogPost.objects.exists())
        self.assertFalse(get_user_model().objects.exists())
        backup.assert_not_called()

    def test_import_prefers_existing_test_account_and_is_idempotent(self):
        User = get_user_model()
        owner = User.objects.create_user("sm1ley-test")
        User.objects.create_user("sm1ley")
        output, backup = self.run_seed("--apply")
        backup.assert_called_once()
        self.assertIn("Imported 3 posts", output)
        self.assertEqual(list(BlogPost.objects.order_by("pk").values_list("title", "text", "cover")), list(POSTS))
        self.assertEqual(set(BlogPost.objects.values_list("owner_id", flat=True)), {owner.pk})
        post = BlogPost.objects.get(title=POSTS[0][0])
        post.text = "User edited this post"
        post.save()
        output, backup = self.run_seed("--apply")
        backup.assert_not_called()
        self.assertEqual(BlogPost.objects.count(), 3)
        post.refresh_from_db()
        self.assertEqual(post.text, "User edited this post")
        home = self.client.get("/")
        self.assertEqual(home.status_code, 200)
        self.assertEqual(len(home.context["notebook"]["posts"]), 3)

    def test_fallback_author_without_password(self):
        self.run_seed("--apply")
        author = get_user_model().objects.get(username="sm1ley")
        self.assertFalse(author.has_usable_password())
        self.assertFalse(author.is_staff)
        self.assertFalse(author.is_superuser)
        self.assertEqual(BlogPost.objects.filter(owner=author).count(), 3)

    def test_delete_only_explicit_ids(self):
        author = get_user_model().objects.create_user("writer")
        test = BlogPost.objects.create(owner=author, title="Test", text="Test")
        other = BlogPost.objects.create(owner=author, title="Keep", text="Keep")
        self.run_seed("--apply", "--delete-id", str(test.pk))
        self.assertFalse(BlogPost.objects.filter(pk=test.pk).exists())
        self.assertTrue(BlogPost.objects.filter(pk=other.pk).exists())
        self.assertEqual(BlogPost.objects.count(), 4)

    def test_missing_id_or_approved_title_aborts(self):
        author = get_user_model().objects.create_user("sm1ley-test")
        test = BlogPost.objects.create(owner=author, title="Test", text="Test")
        with self.assertRaises(CommandError):
            self.run_seed("--apply", "--delete-id", str(test.pk), "--delete-id", "999999")
        self.assertEqual(BlogPost.objects.count(), 1)
        approved = BlogPost.objects.create(owner=author, title=POSTS[0][0], text="Keep")
        with self.assertRaises(CommandError):
            self.run_seed("--apply", "--delete-id", str(approved.pk))
        self.assertEqual(BlogPost.objects.count(), 2)

    def test_conflicting_author_aborts_before_deletion(self):
        author = get_user_model().objects.create_user("someone")
        test = BlogPost.objects.create(owner=author, title="Test", text="Test")
        BlogPost.objects.create(owner=author, title=POSTS[0][0], text="Different post")
        with self.assertRaises(CommandError):
            self.run_seed("--apply", "--delete-id", str(test.pk))
        self.assertEqual(BlogPost.objects.count(), 2)

    def test_backup_failure_prevents_all_changes(self):
        author = get_user_model().objects.create_user("writer")
        test = BlogPost.objects.create(owner=author, title="Test", text="Test")
        with patch("blogs.management.commands.seed_blog.backup_database", side_effect=CommandError("failed")):
            with self.assertRaises(CommandError):
                call_command("seed_blog", "--apply", "--delete-id", str(test.pk), stdout=StringIO())
        self.assertEqual(BlogPost.objects.count(), 1)
        self.assertFalse(get_user_model().objects.filter(username="sm1ley").exists())
