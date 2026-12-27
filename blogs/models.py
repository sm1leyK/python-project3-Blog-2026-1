from django.conf import settings
from django.core.validators import MaxValueValidator
from django.db import models


class BlogPost(models.Model):
    """A persisted article; draft visibility is enforced in the view queries."""

    CATEGORIES = ("Thoughts", "Life", "Projects", "Notes")
    title = models.CharField(max_length=160)
    text = models.TextField()
    # A nullable index into the eight bundled cover illustrations.
    cover = models.PositiveSmallIntegerField(null=True, blank=True, validators=[MaxValueValidator(7)])
    category = models.CharField(max_length=16, choices=[(c, c) for c in CATEGORIES], default="Notes")
    tags = models.CharField(max_length=100, blank=True)
    is_draft = models.BooleanField(default=False)
    date_added = models.DateTimeField(auto_now_add=True)
    # Use a database relation, not a mutable display name, for ownership checks.
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    def __str__(self):
        return self.title


class Profile(models.Model):
    """Optional display metadata attached to a Django user account."""

    POSES = ("wave", "airborne", "nap", "lounge", "hang", "ready")
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    nickname = models.CharField(max_length=32, blank=True)
    bio = models.CharField(max_length=200, blank=True)
    avatar = models.CharField(max_length=16, choices=[(p, p) for p in POSES], default="wave")
