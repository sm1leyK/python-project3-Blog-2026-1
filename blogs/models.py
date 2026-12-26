from django.conf import settings
from django.core.validators import MaxValueValidator
from django.db import models


class BlogPost(models.Model):
    CATEGORIES = ("Thoughts", "Life", "Projects", "Notes")
    title = models.CharField(max_length=160)
    text = models.TextField()
    cover = models.PositiveSmallIntegerField(null=True, blank=True, validators=[MaxValueValidator(7)])
    category = models.CharField(max_length=16, choices=[(c, c) for c in CATEGORIES], default="Notes")
    tags = models.CharField(max_length=100, blank=True)
    is_draft = models.BooleanField(default=False)
    date_added = models.DateTimeField(auto_now_add=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    def __str__(self):
        return self.title


class Profile(models.Model):
    POSES = ("wave", "airborne", "nap", "lounge", "hang", "ready")
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    nickname = models.CharField(max_length=32, blank=True)
    bio = models.CharField(max_length=200, blank=True)
    avatar = models.CharField(max_length=16, choices=[(p, p) for p in POSES], default="wave")
