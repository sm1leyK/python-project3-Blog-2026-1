from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import BlogPost

# Create your tests here.



class BlogPostTests(TestCase):
    def setUp(self):
        self.alice = get_user_model().objects.create_user(
            username="alice",
            password="test-password-123"
        )

        self.post = BlogPost.objects.create(
            title="My Test Issue",
            text="Hello, this is a test.",
            owner=self.alice
        )

    def test_public_home(self):
        response = self.client.get(reverse("blogs:home"))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "My Test Issue")

    def test_public_detail(self):
        response = self.client.get(
            reverse("blogs:detail", args=[self.post.pk])
        )

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Hello, this is a test.")

    def test_guest_cannot_publish(self):
        response = self.client.get(reverse("blogs:new_post"))

        self.assertEqual(response.status_code, 302)

    def test_guest_cannot_edit(self):
        response = self.client.get(
            reverse("blogs:edit_post", args=[self.post.pk])
        )

        self.assertEqual(response.status_code, 302)
    def test_user_can_publish(self):
        self.client.force_login(self.alice)
        count = BlogPost.objects.count()

        response = self.client.post(
            reverse("blogs:new_post"),
            {"title": "New Issue", "text": "New content"}
        )

        self.assertEqual(response.status_code, 302)
        self.assertEqual(BlogPost.objects.count(), count + 1)

        new_post = BlogPost.objects.get(title="New Issue")
        self.assertEqual(new_post.owner, self.alice)

    def test_owner_can_edit(self):
        self.client.force_login(self.alice)
        count = BlogPost.objects.count()

        response = self.client.post(
            reverse("blogs:edit_post", args=[self.post.pk]),
            {"title": "Updated Title", "text": "Updated content"}
        )

        self.assertEqual(response.status_code, 302)

        self.post.refresh_from_db()
        self.assertEqual(self.post.title, "Updated Title")
        self.assertEqual(BlogPost.objects.count(), count)

    def test_other_user_cannot_edit(self):
        bob = get_user_model().objects.create_user(username="bob")
        self.client.force_login(bob)

        url = reverse("blogs:edit_post", args=[self.post.pk])

        self.assertEqual(self.client.get(url).status_code, 403)

        response = self.client.post(
            url,
            {"title": "Changed by Bob", "text": "Changed content"}
        )

        self.assertEqual(response.status_code, 403)

        self.post.refresh_from_db()
        self.assertEqual(self.post.title, "My Test Issue")
        self.assertEqual(self.post.text, "Hello, this is a test.")