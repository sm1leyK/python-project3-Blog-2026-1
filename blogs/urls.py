from django.urls import path
from . import views

app_name = 'blogs'

urlpatterns = [
    path("my-posts/", views.mine, name="mine"),
    path("posts/search/", views.search, name="search"),
    path("posts/<int:pk>/body/", views.body, name="body"),
    path("posts/<int:pk>/delete/", views.delete_post, name="delete_post"),
    path('', views.home, name='home'),
    path("issues/", views.home, {"page": "issues"}, name="issues"),
    path("about/", views.home, {"page": "about"}, name="about"),
    path("posts/<int:pk>/", views.detail, name="detail"),
    path("posts/new/", views.compose, name="new_post"),
    path("posts/<int:pk>/edit/", views.compose, name="edit_post"),
]