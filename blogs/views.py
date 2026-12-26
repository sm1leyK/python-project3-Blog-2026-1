"""Django owns all content, authentication, validation and permissions."""
from zoneinfo import ZoneInfo

from django.contrib.auth.decorators import login_required
from django.contrib.auth.views import LoginView
from django.core.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe, require_http_methods

from .forms import BlogPostForm
from .models import BlogPost

PUBLICATION_ZONE = ZoneInfo("Asia/Shanghai")


def issue_data(post, viewer):
    return {
        "id": post.pk,
        "title": post.title,
        "body": post.text,
        "author": post.owner.get_username(),
        "date": timezone.localdate(post.date_added, PUBLICATION_ZONE).isoformat(),
        "art": post.cover if post.cover is not None else (post.pk - 1) % 8,
        "editable": viewer.is_authenticated and post.owner_id == viewer.pk,
    }


def notebook_context(request, page, form=None, created=False):
    posts = BlogPost.objects.select_related("owner").order_by("-date_added", "-pk")
    data = {
        "page": page,
        "user": request.user.get_username() if request.user.is_authenticated else "",
        "userId": request.user.pk,
        "posts": [issue_data(post, request.user) for post in posts],
        "created": created,
        "today": timezone.localdate(timezone=PUBLICATION_ZONE).isoformat(),
    }
    if form is not None and form.is_bound:
        data["errors"] = [str(message) for errors in form.errors.values() for message in errors]
        if isinstance(form, BlogPostForm):
            data["unsaved"] = {
                "title": form["title"].value() or "",
                "body": form["text"].value() or "",
                "art": form.cleaned_data.get("cover"),
            }
        else:
            data["username"] = form["username"].value() or ""
    return {"notebook": data, "form": form}


class NotebookLogin(LoginView):
    template_name = "blogs/notebook.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context.update(notebook_context(self.request, "login", context["form"]))
        return context


@never_cache
@require_safe
def home(request, page="home"):
    return render(request, "blogs/notebook.html", notebook_context(request, page))


@never_cache
@require_safe
def detail(request, pk):
    post = get_object_or_404(BlogPost, pk=pk)
    created = request.session.get("notebook_created") == pk
    if created:
        del request.session["notebook_created"]
    context = notebook_context(request, f"issue/{pk}", created=created)
    return render(request, "blogs/notebook.html", {**context, "post": post})


@never_cache
@login_required
@require_http_methods(["GET", "POST"])
def new_post(request):
    form = BlogPostForm(request.POST if request.method == "POST" else None)
    if request.method == "POST" and form.is_valid():
        post = form.save(commit=False)
        post.owner = request.user
        post.save()
        request.session["notebook_created"] = post.pk
        return redirect("blogs:detail", pk=post.pk)
    return render(request, "blogs/notebook.html", notebook_context(request, "new", form))


@never_cache
@login_required
@require_http_methods(["GET", "POST"])
def edit_post(request, pk):
    post = get_object_or_404(BlogPost, pk=pk)
    if post.owner_id != request.user.pk:
        raise PermissionDenied
    form = BlogPostForm(request.POST if request.method == "POST" else None, instance=post)
    if request.method == "POST" and form.is_valid():
        if "cover" not in request.POST:
            form.instance.cover = BlogPost.objects.values_list("cover", flat=True).get(pk=pk)
        form.save()
        return redirect("blogs:detail", pk=post.pk)
    context = notebook_context(request, f"edit/{pk}", form)
    return render(request, "blogs/notebook.html", {**context, "post": post})
