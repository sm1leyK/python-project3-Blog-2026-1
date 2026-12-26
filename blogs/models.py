from django.db import models
from django.conf import settings
from django.core.validators import MaxValueValidator
# Create your models here.



class BlogPost(models.Model):

    title = models.CharField(max_length=160)

    text = models.TextField()
    cover = models.PositiveSmallIntegerField(null=True, blank=True, validators=[MaxValueValidator(7)])

    date_added = models.DateTimeField(auto_now_add=True)

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    def __str__(self):
        return self.title