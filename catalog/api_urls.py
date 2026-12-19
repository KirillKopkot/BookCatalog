from django.urls import path

from . import views

# Подключается в booknest/urls.py по адресу /api/
urlpatterns = [
    path('genres/', views.genre_list),
    path('books/', views.book_list),
    path('books/top/', views.book_top),  # выше books/<id>/
    path('books/<int:book_id>/', views.book_detail),
]
