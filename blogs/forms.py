from django import forms

from .models import BlogPost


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
