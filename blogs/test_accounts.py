from django.contrib.auth import get_user_model
from django.test import TestCase, Client

from .models import BlogPost, Profile


class Accounts(TestCase):
    def setUp(self):
        self.data = dict(username="newwriter", password1="Note!book2048", password2="Note!book2048")
        self.signup = "/accounts/signup/"
        self.profile = "/accounts/profile/"

    def test_signup_login_and_profile(self):
        self.assertRedirects(self.client.post(self.signup, self.data), self.profile)
        user = get_user_model().objects.get()
        self.assertFalse(user.is_staff)
        self.assertTrue(user.check_password(self.data["password1"]))
        self.assertEqual(int(self.client.session["_auth_user_id"]), user.pk)
        self.assertRedirects(self.client.post(self.profile, dict(nickname="天空", bio="日记", avatar="nap")), "/my-posts/")
        post = BlogPost.objects.create(owner=user, title="test", text="text")
        self.client.logout()
        data = self.client.get(f"/posts/{post.pk}/body/").json()
        self.assertEqual(data["profile"], dict(nickname="天空", bio="日记", avatar="nap"))
        self.assertEqual(data["author"], "newwriter")

    def test_invalid_signup(self):
        get_user_model().objects.create_user("Taken")
        for change in [dict(username="taken"), dict(username="sm1ley"), dict(password2="bad"),
                       dict(password1="123", password2="123")]:
            response = self.client.post(self.signup, {**self.data, **change})
            self.assertTrue(response.context["notebook"]["errors"])
            self.assertNotContains(response, self.data["password1"])
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_profile_owner_and_validation(self):
        self.assertEqual(self.client.get(self.profile).status_code, 302)
        a = get_user_model().objects.create_user("first")
        b = get_user_model().objects.create_user("second")
        self.client.force_login(b)
        self.client.post(self.profile, dict(user=a.pk, avatar="wave", nickname="Bob"))
        self.assertEqual(Profile.objects.get().user_id, b.pk)
        self.client.post(self.profile, dict(avatar="unknown", nickname="Bad"))
        self.assertEqual(Profile.objects.get().nickname, "Bob")

    def test_signup_csrf(self):
        self.assertEqual(Client(enforce_csrf_checks=True).post(self.signup, self.data).status_code, 403)
