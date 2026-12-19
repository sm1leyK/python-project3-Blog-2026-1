from django.shortcuts import render
# Create your views here.
from django.http import HttpResponse

def home(request):
    context = {
        'site_name': 'Blog (2026) #1',
        'name': 'Ruikang Huang',
        'introduction': 'I study artificial intelligence.',
        'interests': ['CS', 'Football', 'Films']
    }

    return render(request, 'blogs/home.html', context)
