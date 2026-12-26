from django import forms

from django.contrib.auth.forms import UserCreationForm

from .models import BlogPost, Profile


class BlogPostForm(forms.ModelForm):
    class Meta:
        model = BlogPost
        fields = ["title", "text", "cover", "category", "tags"]

    def __init__(self, data=None, *args, **kwargs):
        # Older clients only submit title, text and optionally cover.
        if data is not None:
            data = data.copy()
            original = kwargs.get("instance") or BlogPost()
            for name in ("category", "tags", "cover"):
                data.setdefault(name, getattr(original, name))
        super().__init__(data, *args, **kwargs)

    def clean_tags(self):
        tags = self.cleaned_data["tags"].replace("，", ",").split(",")
        return ",".join(dict.fromkeys(tag.strip() for tag in tags if tag.strip()))


class SignupForm(UserCreationForm):
    def clean_username(self):
        name = super().clean_username()
        if name and name.casefold() in {"sm1ley", "sm1leyk", "sm1ley-test", "demo-reader"}:
            raise forms.ValidationError("This name is reserved for the notebook.")
        return name


class ProfileForm(forms.ModelForm):
    class Meta:
        model = Profile
        fields = ["nickname", "bio", "avatar"]
