from django.contrib.auth.models import User
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


# Жанр книги. Хранит название жанра (уникальное).
# Связи: на него ссылаются Book (жанр книги) и UserBook (жанр книги из «моих книг»).
class Genre(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


# Автор книги. Хранит имя, страну и год рождения (страна и год необязательны).
# Связи: на него ссылается Book (у одного автора может быть много книг).
class Author(models.Model):
    name = models.CharField(max_length=200)
    country = models.CharField(max_length=100, blank=True)
    birth_year = models.PositiveSmallIntegerField(null=True, blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


# Книга каталога. Хранит название, год, описание, путь к обложке и среднюю оценку.
# Связи: Author и Genre (многие книги -> один автор / один жанр);
# на неё ссылается Review (отзывы к книге, related_name="reviews").
class Book(models.Model):
    title = models.CharField(max_length=200)
    author = models.ForeignKey(Author, on_delete=models.PROTECT, related_name='books')
    genre = models.ForeignKey(Genre, on_delete=models.PROTECT, related_name='books')
    year = models.PositiveSmallIntegerField()
    description = models.TextField(blank=True)
    cover = models.CharField(max_length=300, blank=True)  # путь к картинке, может быть пустым
    rating = models.FloatField(default=1, validators=[MinValueValidator(1), MaxValueValidator(5)])
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['title']

    def __str__(self):
        return self.title


# Профиль пользователя: дополнительные данные к встроенной модели User.
# Хранит год рождения (может быть пустым, например у пользователя, созданного в админке).
# Связи: User (один к одному, related_name="profile").
class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    birth_year = models.PositiveSmallIntegerField(null=True, blank=True)

    def __str__(self):
        return self.user.username


# Отзыв пользователя о книге. Хранит оценку 1–5, текст и дату.
# Связи: Book (related_name="reviews") и User (встроенная модель Django).
class Review(models.Model):
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username} -> {self.book.title} ({self.rating})'


# Книга из списка «Мои книги». Хранит название, автора текстом, год, обложку,
# короткий отзыв и источник (добавлена вручную или найдена в OpenLibrary).
# Связи: User (чей список) и Genre (необязательно).
class UserBook(models.Model):
    SOURCE_CHOICES = [
        ('manual', 'Manual'),
        ('openlibrary', 'OpenLibrary'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='my_books')
    title = models.CharField(max_length=200)
    author_name = models.CharField(max_length=200)
    year = models.PositiveSmallIntegerField(null=True, blank=True)
    genre = models.ForeignKey(Genre, on_delete=models.SET_NULL, null=True, blank=True,
                              related_name='user_books')
    cover = models.CharField(max_length=300, blank=True)
    note = models.CharField(max_length=300, blank=True)  # короткий отзыв
    source = models.CharField(max_length=20, choices=SOURCE_CHOICES, default='manual')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title} ({self.user.username})'
