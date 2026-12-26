from io import StringIO
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase

from .models import BlogPost


class PublishingTests(TestCase):
    def setUp(self):
        self.writer = get_user_model().objects.create_user("writer")
        self.reader = get_user_model().objects.create_user("reader")
        self.data = dict(title="Notebook", text="private words", category="Life",
                         tags="AI， Django,AI", action="draft", cover=0)

    def draft(self):
        self.client.force_login(self.writer)
        self.assertRedirects(self.client.post("/posts/new/", self.data), "/my-posts/")
        return BlogPost.objects.get()

    def test_draft_is_private_on_every_route(self):
        post = self.draft()
        self.assertContains(self.client.get("/my-posts/"), "Notebook")
        self.assertNotContains(self.client.get("/"), "Notebook")
        self.client.logout()
        for account in (None, self.reader):
            if account:
                self.client.force_login(account)
                self.assertNotContains(self.client.get("/my-posts/"), "Notebook")
                self.assertEqual(self.client.get(f"/posts/{post.pk}/edit/").status_code, 404)
            for path in ["/", "/issues/", "/about/", f"/posts/{post.pk}/", f"/posts/{post.pk}/body/"]:
                response = self.client.get(path)
                self.assertNotIn(b"private words", response.content)
            self.assertEqual(self.client.get("/posts/search/?q=private").json(), [])

    def test_publish_in_place_and_preserve_metadata(self):
        post = self.draft()
        self.assertTrue(post.is_draft)
        self.assertEqual(post.tags, "AI,Django")
        path = f"/posts/{post.pk}/edit/"
        self.client.post(path, dict(title="Revised", text="Body"))
        post.refresh_from_db()
        self.assertTrue(post.is_draft)
        self.assertEqual(post.cover, 0)
        self.assertEqual(post.category, "Life")
        self.assertRedirects(self.client.post(path, {**self.data, "action": "publish"}), f"/posts/{post.pk}/")
        self.assertEqual(BlogPost.objects.count(), 1)
        self.assertFalse(BlogPost.objects.get().is_draft)
        self.client.logout()
        self.assertEqual(self.client.get(f"/posts/{post.pk}/body/").json()["body"], self.data["text"])

    def test_home_lists_every_post_and_fetches_body_separately(self):
        for i in range(8):
            post = BlogPost.objects.create(owner=self.writer, title=str(i), text="X" * 150 + "needle")
        home = self.client.get("/")
        self.assertNotContains(home, "needle")
        self.assertEqual([p["title"] for p in home.context["notebook"]["posts"]], list("76543210"))
        self.assertEqual(len(self.client.get("/posts/search/?q=needle").json()), 8)
        self.assertContains(self.client.get(f"/posts/{post.pk}/"), "needle")

    def test_delete_needs_confirmation_and_owner(self):
        post = BlogPost.objects.create(owner=self.writer, title="T", text="B")
        path = f"/posts/{post.pk}/delete/"
        self.assertEqual(self.client.post(path).status_code, 302)
        self.client.force_login(self.reader)
        self.assertContains(self.client.post(path, {"confirm": post.pk}), "not your notebook", status_code=403)
        self.client.force_login(self.writer)
        self.assertEqual(self.client.get(path).status_code, 405)
        self.assertEqual(self.client.post(path).status_code, 400)
        self.assertTrue(BlogPost.objects.exists())
        self.assertRedirects(self.client.post(path, {"confirm": post.pk}), "/my-posts/")
        self.assertFalse(BlogPost.objects.exists())

    def test_unknown_post_and_page(self):
        for path in ("/posts/999/", "/lost/"):
            self.assertContains(self.client.get(path), "wandered off", status_code=404)

    def test_reject_unknown_category(self):
        self.client.force_login(self.writer)
        response = self.client.post("/posts/new/", {**self.data, "category": "invalid"})
        self.assertTrue(response.context["notebook"]["errors"])
        self.assertFalse(BlogPost.objects.exists())

    @patch("blogs.management.commands.setup_demo.call_command")
    def test_demo_preserves_passwords_and_posts(self, migrate):
        call_command("setup_demo", stdout=StringIO())
        password = get_user_model().objects.get(username="sm1ley").password
        call_command("setup_demo", stdout=StringIO())
        self.assertEqual(get_user_model().objects.get(username="sm1ley").password, password)
        self.assertEqual(BlogPost.objects.count(), 3)
        self.assertFalse(get_user_model().objects.get(username="demo-reader").is_staff)
