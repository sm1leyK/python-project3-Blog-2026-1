from django.shortcuts import render, redirect, get_object_or_404
from .models import BlogPost
from .forms import BlogPostForm
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
# Create your views here.

def home(request):
    posts = BlogPost.objects.all().order_by("-date_added", "-pk")
    
    context = {
        'site_name': 'Blog (2026) #1',
        'name': 'Ruikang Huang',
        'introduction': 'I study artificial intelligence.',
        'interests': ['CS', 'Football', 'Films'],
        "posts": posts,
    }

    return render(request, 'blogs/home.html', context)

def detail(request, pk):
    post = get_object_or_404(BlogPost, pk=pk)

    return render(request, "blogs/detail.html", {"post": post})

@login_required
def new_post(request):
    if request.method == "POST":
        form = BlogPostForm(request.POST)

        if form.is_valid():
            post = form.save(commit=False)
            post.owner = request.user
            post.save()
            return redirect("blogs:detail", pk=post.pk)
    else:
        form = BlogPostForm()

    return render(request, "blogs/new_post.html", {"form": form})

@login_required
def edit_post(request, pk):
    post = get_object_or_404(BlogPost, pk=pk)

    if post.owner != request.user:
        raise PermissionDenied

    if request.method == "POST":
        form = BlogPostForm(request.POST, instance=post)

        if form.is_valid():
            form.save()
            return redirect("blogs:detail", pk=post.pk)
    else:
        form = BlogPostForm(instance=post)

    return render(request, "blogs/edit_post.html", {
        "form": form,
        "post": post,
    })