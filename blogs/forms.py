from django import forms

from django.contrib.auth.forms import UserCreationForm

from .models import BlogPost, Profile


class BlogPostForm(forms.ModelForm):
    """Whitelist editable content fields; identity and draft state are set by the view."""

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
        """Accept both comma styles, trim whitespace and preserve unique tag order."""
        tags = self.cleaned_data["tags"].replace("，", ",").split(",")
        return ",".join(dict.fromkeys(tag.strip() for tag in tags if tag.strip()))


class SignupForm(UserCreationForm):
    """Retain Django password checks and reserve the demo/author identities."""

    def clean_username(self):
        name = super().clean_username()
        if name and name.casefold() in {"sm1ley", "sm1leyk", "sm1ley-test", "demo-reader"}:
            raise forms.ValidationError("This name is reserved for the notebook.")
        return name


class ProfileForm(forms.ModelForm):
    """Allow display fields only; users cannot change the linked account here."""

    class Meta:
        model = Profile
        fields = ["nickname", "bio", "avatar"]
