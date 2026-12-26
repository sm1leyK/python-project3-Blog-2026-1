from datetime import datetime, timezone
from django.contrib.auth import get_user_model
from django.contrib.staticfiles import finders
from django.test import Client, TestCase
from django.urls import reverse

from .models import BlogPost


class NotebookTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.author = get_user_model().objects.create_user("writer", password="test-only-notebook")
        cls.reader = get_user_model().objects.create_user("reader")

    def test_empty_blog_and_routes(self):
        for url, page in (("/", "home"), ("/issues/", "issues"), ("/about/", "about")):
            res = self.client.get(url)
            self.assertEqual(res.status_code, 200)
            self.assertEqual(res.context["notebook"]["posts"], [])
            self.assertEqual(res.context["notebook"]["page"], page)
            self.assertContains(res, "/static/blogs/notebook/assets/notebook.js")
        self.assertEqual(self.client.get("/posts/999/").status_code, 404)
        self.assertTrue(finders.find("blogs/notebook/assets/notebook.css"))
        self.assertTrue(finders.find("blogs/notebook/assets/notebook.js"))

    def test_old_post_day_and_escaping(self):
        post = BlogPost.objects.create(owner=self.author, title="原有文章", text="</script><script>bad()</script>")
        BlogPost.objects.filter(pk=post.pk).update(date_added=datetime(2026, 12, 18, 18, tzinfo=timezone.utc))
        res = self.client.get("/")
        item = res.context["notebook"]["posts"][0]
        self.assertEqual(item["date"], "2026-12-19")
        self.assertFalse(item["editable"])
        self.assertIn(item["art"], range(8))
        self.assertNotContains(res, "<script>bad()</script>")
        self.client.force_login(self.author)
        self.assertTrue(self.client.get("/").context["notebook"]["posts"][0]["editable"])

    def test_csrf_login_publish_edit_logout(self):
        c = Client(enforce_csrf_checks=True)
        login = c.get("/accounts/login/?next=/posts/new/")
        self.assertEqual(login.context["next"], "/posts/new/")
        self.assertEqual(c.post("/accounts/login/", {}).status_code, 403)
        def submit(url, **fields):
            return c.post(url, {**fields, "csrfmiddlewaretoken": c.cookies["csrftoken"].value})
        res = submit("/accounts/login/", username="writer", password="test-only-notebook", next="/posts/new/")
        self.assertRedirects(res, "/posts/new/")
        self.assertEqual(c.post("/posts/new/", {"title": "oops"}).status_code, 403)
        created = submit("/posts/new/", title="新的一期", text="你好\n\nWorld", cover="0", owner=self.reader.pk)
        entry = BlogPost.objects.get()
        self.assertEqual((entry.owner, entry.cover), (self.author, 0))
        self.assertEqual(created.url, f"/posts/{entry.pk}/")
        self.assertTrue(c.get(created.url).context["notebook"]["created"])
        self.assertFalse(c.get(created.url).context["notebook"]["created"])
        edited = submit(created.url + "edit/", title="已修改", text="正文", cover="7")
        self.assertEqual(edited.url, created.url)
        self.assertEqual(c.get("/").context["notebook"]["posts"][0]["art"], 7)
        self.assertEqual(BlogPost.objects.count(), 1)
        self.assertEqual(c.get("/accounts/logout/").status_code, 405)
        self.assertRedirects(submit("/accounts/logout/"), "/")
        self.assertEqual(c.get(created.url + "edit/").status_code, 302)

    def test_invalid_cover_and_failed_login(self):
        res = self.client.post(reverse("login"), dict(username="writer", password="wrong-unique-password"))
        self.assertTrue(res.context["notebook"]["errors"])
        self.assertNotContains(res, "wrong-unique-password")
        self.client.force_login(self.author)
        res = self.client.post("/posts/new/", dict(title="Hi", text="body", cover="8"))
        self.assertTrue(res.context["notebook"]["errors"])
        self.assertEqual(res.context["notebook"]["unsaved"]["body"], "body")
        self.assertFalse(BlogPost.objects.exists())

    def test_other_author_cannot_change_cover(self):
        post = BlogPost.objects.create(owner=self.author, title="T", text="B", cover=6)
        self.client.force_login(self.reader)
        self.assertFalse(self.client.get("/").context["notebook"]["posts"][0]["editable"])
        self.assertEqual(self.client.post(f"/posts/{post.pk}/edit/", dict(title="Bad", text="Bad", cover=1)).status_code,403)
        post.refresh_from_db()
        self.assertEqual(post.cover, 6)
