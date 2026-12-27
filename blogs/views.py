"""Django owns all content, authentication, validation and permissions."""
from zoneinfo import ZoneInfo

import django.contrib.auth as auth
from django.contrib.auth.decorators import login_required
from django.contrib.auth.views import LoginView
from django.db.models.functions import Substr
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe, require_http_methods, require_POST

from .forms import BlogPostForm, SignupForm, ProfileForm
from .models import BlogPost, Profile

PUBLICATION_ZONE = ZoneInfo("Asia/Shanghai")


def post_data(post, viewer, full=False):
    """Serialize a post already authorized by the caller. Lists omit the full body."""
    return {
        "id": post.pk, "title": post.title,
        "body": post.text if full else post.excerpt,
        "full": full, "tag": post.category, "tags": post.tags,
        "draft": post.is_draft, "author": post.owner.get_username(),
        "profile": profile_data(post.owner) if full else None,
        "nickname": getattr(getattr(post.owner, "profile", None), "nickname", ""),
        "date": timezone.localdate(post.date_added, PUBLICATION_ZONE).isoformat(),
        "art": post.cover if post.cover is not None else (post.pk - 1) % 8,
        "editable": viewer.is_authenticated and post.owner_id == viewer.pk,
    }


def summaries():
    """Return a stable date/ID order and fetch only the first 120 characters of text."""
    # Join related records in the same query to avoid one author query per card.
    return (BlogPost.objects.select_related("owner__profile").defer("text")
            .annotate(excerpt=Substr("text", 1, 120)).order_by("-date_added", "-pk"))


def notebook_context(request, page, form=None, post=None):
    """Build the initial JSON payload; Django remains the authority for permissions."""
    data = {
        "page": page, "posts": [], "categories": BlogPost.CATEGORIES,
        "user": request.user.get_username() if request.user.is_authenticated else "",
        "userId": request.user.pk,
        "profile": profile_data(request.user) if request.user.is_authenticated else None,
        "today": timezone.localdate(timezone=PUBLICATION_ZONE).isoformat(),
    }
    # Every public list excludes drafts before serialization; hiding cards in React is not enough.
    if page in ("home", "issues", "about") or page.startswith("issue/"):
        data["posts"] = [post_data(p, request.user) for p in summaries().filter(is_draft=False)]
    if post:
        data["current"] = post_data(post, request.user, full=True)
    # Preserve submitted values and validation errors when a POST is rejected.
    if form is not None and form.is_bound:
        data["errors"] = [str(message) for errors in form.errors.values() for message in errors]
        if isinstance(form, BlogPostForm):
            data["unsaved"] = {
                "title": form["title"].value() or "", "body": form["text"].value() or "",
                "art": form.cleaned_data.get("cover"), "tag": form["category"].value(),
                "tags": form["tags"].value() or "",
            }
        elif "username" in form.fields:
            data["username"] = form["username"].value() or ""
    return {"notebook": data, "form": form, "post": post}


class NotebookLogin(LoginView):
    """Reuse Django authentication while supplying the notebook interface data."""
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
def missing(request, exception=None, unmatched=None):
    return render(request, "blogs/error.html", {"code": 404}, status=404)


@never_cache
def forbidden(request, exception=None):
    return render(request, "blogs/error.html", {"code": 403}, status=403)


@never_cache
@require_safe
def detail(request, pk):
    """Serve a public article and consume one-time publication notices."""
    post = BlogPost.objects.select_related("owner__profile").filter(pk=pk, is_draft=False).first()
    if not post:
        return missing(request)
    context = notebook_context(request, f"issue/{pk}", post=post)
    created = request.session.get("notebook_created") == pk
    if created:
        del request.session["notebook_created"]
    context["notebook"]["created"] = created
    context["notebook"]["clearDraft"] = request.session.pop("clear_draft", False)
    return render(request, "blogs/notebook.html", context)


@never_cache
@require_safe
def body(request, pk):
    """Load a public full article on demand; the archive sends summaries only."""
    post = BlogPost.objects.select_related("owner__profile").filter(pk=pk, is_draft=False).first()
    if not post:
        return JsonResponse({"error": "Not found"}, status=404)
    return JsonResponse(post_data(post, request.user, full=True))


@never_cache
@require_safe
def search(request):
    """Return matching public post IDs without leaking private drafts."""
    q = request.GET.get("q", "").strip()[:160]
    ids = BlogPost.objects.filter(is_draft=False, text__icontains=q).values_list("pk", flat=True)
    return JsonResponse(list(ids) if q else [], safe=False)


@never_cache
@login_required
@require_safe
def mine(request):
    """List only the signed-in user’s articles, including their private drafts."""
    context = notebook_context(request, "mine")
    data = context["notebook"]
    data["mine"] = [post_data(p, request.user) for p in summaries().filter(owner=request.user)]
    data["notice"] = request.session.pop("notice", "")
    data["clearDraft"] = request.session.pop("clear_draft", False)
    return render(request, "blogs/notebook.html", context)


@never_cache
@login_required
@require_http_methods(["GET", "POST"])
def compose(request, pk=None):
    """Create or update an article through a ModelForm after checking ownership."""
    post = None
    if pk is not None:
        post = BlogPost.objects.filter(pk=pk).first()
        # Hide the existence of another user’s draft. Refuse edits to public posts owned by others.
        if not post or (post.is_draft and post.owner_id != request.user.pk):
            return missing(request)
        if post.owner_id != request.user.pk:
            return forbidden(request)
    was_draft = post is not None and post.is_draft
    # instance=None creates a new row; passing the existing row updates the same primary key.
    form = BlogPostForm(request.POST if request.method == "POST" else None, instance=post)
    if request.method == "POST" and form.is_valid():
        saved = form.save(commit=False)
        # Never trust an author ID submitted by the browser.
        saved.owner = request.user
        saved.is_draft = request.POST.get("action", "draft" if was_draft else "publish") == "draft"
        # Use the first publication date, but do not reset it during ordinary edits.
        if was_draft and not saved.is_draft:
            saved.date_added = timezone.now()
        saved.save()
        if not pk:
            request.session["clear_draft"] = True
        # POST -> redirect -> GET avoids a duplicate write when the user refreshes.
        if saved.is_draft:
            request.session["notice"] = "Draft saved"
            return redirect("blogs:mine")
        if not pk or was_draft:
            request.session["notebook_created"] = saved.pk
        return redirect("blogs:detail", pk=saved.pk)
    page = f"edit/{pk}" if pk else "new"
    return render(request, "blogs/notebook.html", notebook_context(request, page, form, post))


@never_cache
@login_required
@require_POST
def delete_post(request, pk):
    """Require login, POST, ownership and explicit confirmation before deleting."""
    post = BlogPost.objects.filter(pk=pk).first()
    if not post or (post.is_draft and post.owner_id != request.user.pk):
        return missing(request)
    if post.owner_id != request.user.pk:
        return forbidden(request)
    if request.POST.get("confirm") != str(pk):
        return JsonResponse({"error": "Confirmation required"}, status=400)
    post.delete()
    request.session["notice"] = "Post deleted"
    return redirect("blogs:mine")


def profile_data(user):
    """Use default display fields without creating an empty profile on a read."""
    profile = getattr(user, "profile", None) or Profile(user=user)
    return {"nickname": profile.nickname, "bio": profile.bio, "avatar": profile.avatar}


@never_cache
@require_http_methods(["GET", "POST"])
def signup(request):
    """Validate account creation with Django and establish the new login session."""
    if request.user.is_authenticated:
        return redirect("blogs:mine")
    form = SignupForm(request.POST if request.method == "POST" else None)
    if request.method == "POST" and form.is_valid():
        auth.login(request, form.save())
        return redirect("blogs:profile")
    return render(request, "blogs/notebook.html", notebook_context(request, "signup", form))


@never_cache
@login_required
@require_http_methods(["GET", "POST"])
def profile(request):
    """Edit only the current user’s one-to-one profile."""
    record = getattr(request.user, "profile", None) or Profile(user=request.user)
    form = ProfileForm(request.POST if request.method == "POST" else None, instance=record)
    if request.method == "POST" and form.is_valid():
        form.save()
        request.session["notice"] = "Profile saved"
        return redirect("blogs:mine")
    context = notebook_context(request, "profile", form)
    context["notebook"]["poses"] = Profile.POSES
    if form.is_bound:
        context["notebook"]["profile"] = {k: form[k].value() or "" for k in form.fields}
    return render(request, "blogs/notebook.html", context)
