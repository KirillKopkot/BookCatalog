from django.urls import path, re_path

from . import views

# Подключается в booknest/urls.py по адресу /api/
urlpatterns = [
    path('my-books/', views.my_books),
    path('my-books/<int:book_id>/', views.my_book_delete),
    path('csrf/', views.csrf),
    path('register/', views.register),
    path('login/', views.login_view),
    path('logout/', views.logout_view),
    path('me/', views.me),
    path('genres/', views.genre_list),
    path('books/', views.book_list),
    path('books/top/', views.book_top),  # выше books/<id>/
    path('books/<int:book_id>/', views.book_detail),
    path('books/<int:book_id>/reviews/', views.book_reviews),
    re_path(r'^(?P<path>.*)$', views.api_not_found),  # последним: любой другой адрес -> JSON 404
]
