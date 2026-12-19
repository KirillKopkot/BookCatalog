from django.contrib import admin

from .models import Author, Book, Genre, Profile, Review, UserBook

# Встроенная админка Django — только для проверки данных
admin.site.register(Genre)
admin.site.register(Author)
admin.site.register(Book)
admin.site.register(Review)
admin.site.register(UserBook)
admin.site.register(Profile)
