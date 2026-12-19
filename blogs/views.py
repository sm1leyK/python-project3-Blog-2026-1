from django.shortcuts import render
from .models import BlogPost
from django.shortcuts import get_object_or_404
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