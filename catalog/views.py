import json
import re
from datetime import date

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.db import IntegrityError, transaction
from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from .models import Book, Genre, Profile, Review, UserBook

# Допустимые значения параметра sort -> поле сортировки.
# Год и рейтинг — от большего к меньшему (как в подписях на странице), название — по алфавиту.
SORT_FIELDS = {
    'title': 'title',
    'year': '-year',  # сначала новые
    'rating': '-rating',
}


# Превращает книгу в словарь для JSON. Без описания — оно нужно только на странице книги.
# with_description=True добавляет description (для одной книги).
def book_to_dict(book, with_description=False):
    data = {
        'id': book.id,
        'title': book.title,
        'author': book.author.name,
        'genre': book.genre.name,
        'year': book.year,
        'cover': book.cover,
        'rating': book.rating,
    }
    if with_description:
        data['description'] = book.description
    return data


# GET /api/genres/ — список жанров [{id, name}].
def genre_list(request):
    genres = [{'id': g.id, 'name': g.name} for g in Genre.objects.all()]
    return JsonResponse(genres, safe=False)


# GET /api/books/?q=&genre=&sort= — список книг с поиском, фильтром по жанру и сортировкой.
def book_list(request):
    books = Book.objects.select_related('author', 'genre')

    q = request.GET.get('q', '').strip()
    if q:
        books = books.filter(Q(title__icontains=q) | Q(author__name__icontains=q))

    genre = request.GET.get('genre', '')
    if genre.isdigit():
        books = books.filter(genre_id=int(genre))

    sort = request.GET.get('sort', '')
    if sort in SORT_FIELDS:
        books = books.order_by(SORT_FIELDS[sort], 'title')

    return JsonResponse([book_to_dict(b) for b in books], safe=False)


# GET /api/books/<id>/ — одна книга со всеми полями; 404, если её нет.
def book_detail(request, book_id):
    try:
        book = Book.objects.select_related('author', 'genre').get(pk=book_id)
    except Book.DoesNotExist:
        return JsonResponse({'error': 'Book not found'}, status=404)
    return JsonResponse(book_to_dict(book, with_description=True))


# GET /api/books/top/ — 4 книги с самым высоким рейтингом для главной страницы.
def book_top(request):
    books = Book.objects.select_related('author', 'genre').order_by('-rating', 'title')[:4]
    return JsonResponse([book_to_dict(b) for b in books], safe=False)


# ---------- Отзывы ----------

MAX_REVIEW_LENGTH = 1000


def review_to_dict(review):
    return {
        'id': review.id,
        'username': review.user.username,
        'rating': review.rating,
        'text': review.text,
        'created_at': review.created_at.isoformat(),
    }


# GET /api/books/<id>/reviews/ — отзывы к книге, новые сверху.
# POST — добавить отзыв (только для вошедшего): {rating: 1-5, text}. Автор берётся из сессии.
@require_http_methods(['GET', 'POST'])
def book_reviews(request, book_id):
    try:
        book = Book.objects.get(pk=book_id)
    except Book.DoesNotExist:
        return JsonResponse({'error': 'Book not found'}, status=404)

    if request.method == 'GET':
        reviews = book.reviews.select_related('user').order_by('-created_at', '-id')
        return JsonResponse([review_to_dict(r) for r in reviews], safe=False)

    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Log in to leave a review'}, status=401)

    data = read_json(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    rating = data.get('rating')
    # bool в Python — подвид int, поэтому True/False отсекаем отдельно.
    if isinstance(rating, str) and rating.strip().isdigit():
        rating = int(rating)
    if not isinstance(rating, int) or isinstance(rating, bool) or not 1 <= rating <= 5:
        return JsonResponse({'errors': {'rating': 'Choose a rating from 1 to 5.'}}, status=400)

    text = text_field(data, 'text')
    if text == '':
        return JsonResponse({'errors': {'text': 'Write your review.'}}, status=400)
    if len(text) > MAX_REVIEW_LENGTH:
        return JsonResponse(
            {'errors': {'text': f'Review must be at most {MAX_REVIEW_LENGTH} characters.'}}, status=400)

    review = Review.objects.create(book=book, user=request.user, rating=rating, text=text)
    return JsonResponse(review_to_dict(review), status=201)


# ---------- My Books (только для вошедшего пользователя) ----------

def user_book_to_dict(book):
    return {
        'id': book.id,
        'title': book.title,
        'author_name': book.author_name,
        'year': book.year,
        'genre': book.genre.name if book.genre else None,
        'cover': book.cover,
        'note': book.note,
        'source': book.source,
        'created_at': book.created_at.isoformat(),
    }


# Проверяет данные новой книги. Возвращает (значения для создания, ошибки по полям).
def validate_user_book(data):
    errors = {}
    title = text_field(data, 'title')
    author_name = text_field(data, 'author_name')
    cover = text_field(data, 'cover')
    note = text_field(data, 'note')
    source = data.get('source', 'manual')

    if title == '':
        errors['title'] = 'Enter the title.'
    elif len(title) > 200:
        errors['title'] = 'Title must be at most 200 characters.'
    if author_name == '':
        errors['author_name'] = 'Enter the author.'
    elif len(author_name) > 200:
        errors['author_name'] = 'Author must be at most 200 characters.'
    if len(cover) > 300:
        errors['cover'] = 'Cover path must be at most 300 characters.'
    if len(note) > 300:
        errors['note'] = 'Review must be at most 300 characters.'
    if source not in dict(UserBook.SOURCE_CHOICES):
        errors['source'] = 'Source must be "manual" or "openlibrary".'

    # Год необязателен: пусто/None -> без года.
    year = data.get('year')
    if year in (None, ''):
        year = None
    elif isinstance(year, bool) or not (isinstance(year, int) or
                                        (isinstance(year, str) and year.strip().isdigit())):
        errors['year'] = 'Enter a valid year.'
    else:
        year = int(year)
        if not 1 <= year <= date.today().year:
            errors['year'] = f'Enter a year from 1 to {date.today().year}.'

    # Жанр необязателен; если указан, должен существовать.
    genre = data.get('genre')
    if genre in (None, ''):
        genre = None
    else:
        valid_id = isinstance(genre, int) and not isinstance(genre, bool) or \
            (isinstance(genre, str) and genre.strip().isdigit())
        genre = Genre.objects.filter(pk=int(genre)).first() if valid_id else None
        if genre is None:
            errors['genre'] = 'Choose a genre from the list.'

    values = {'title': title, 'author_name': author_name, 'year': year, 'genre': genre,
              'cover': cover, 'note': note, 'source': source}
    return values, errors


# GET /api/my-books/ — книги текущего пользователя (только его).
# POST /api/my-books/ — добавить книгу.
@require_http_methods(['GET', 'POST'])
def my_books(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Log in to use My Books'}, status=401)

    if request.method == 'GET':
        books = UserBook.objects.filter(user=request.user).select_related('genre')
        return JsonResponse([user_book_to_dict(b) for b in books], safe=False)

    data = read_json(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    values, errors = validate_user_book(data)
    if errors:
        return JsonResponse({'errors': errors}, status=400)

    duplicate = UserBook.objects.filter(
        user=request.user, title__iexact=values['title'], author_name__iexact=values['author_name'])
    if duplicate.exists():
        return JsonResponse({'error': 'Already in My Books'}, status=400)

    book = UserBook.objects.create(user=request.user, **values)
    return JsonResponse(user_book_to_dict(book), status=201)


# DELETE /api/my-books/<id>/ — удалить свою книгу; чужая или несуществующая — 404.
@require_http_methods(['DELETE'])
def my_book_delete(request, book_id):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Log in to use My Books'}, status=401)
    deleted, _ = UserBook.objects.filter(pk=book_id, user=request.user).delete()
    if not deleted:
        return JsonResponse({'error': 'Book not found'}, status=404)
    return JsonResponse({'ok': True})


# Любой неизвестный адрес /api/... — JSON-ошибка 404 вместо HTML-страницы.
def api_not_found(request, path=''):
    return JsonResponse({'error': 'API endpoint not found'}, status=404)


# Ответ на неверный или отсутствующий CSRF-токен (settings.CSRF_FAILURE_VIEW): JSON 403.
def csrf_failure(request, reason=''):
    return JsonResponse(
        {'error': 'Security token is missing or expired. Reload the page and try again.'}, status=403)


# ---------- Авторизация (сессии Django) ----------

# GET /api/csrf/ — ставит cookie csrftoken; фронтенд вызывает её в начале каждой страницы.
@ensure_csrf_cookie
@require_GET
def csrf(request):
    return JsonResponse({'ok': True})


# Читает JSON из тела запроса; если это не объект JSON — возвращает None.
def read_json(request):
    try:
        data = json.loads(request.body)
    except ValueError:
        return None
    return data if isinstance(data, dict) else None


# Значение поля как строка без пробелов по краям (не строка -> '').
def text_field(data, name):
    value = data.get(name, '')
    return value.strip() if isinstance(value, str) else ''


# Проверки повторяют register.js. Каждая возвращает текст ошибки или ''.
def check_username(username):
    if len(username) < 3:
        return 'Username must be at least 3 characters.'
    if len(username) > 150:
        return 'Username must be at most 150 characters.'
    if User.objects.filter(username__iexact=username).exists():
        return 'This username is already taken.'
    return ''


def check_email(email):
    if email == '':
        return 'Enter your email.'
    if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]{2,}$', email):
        return 'Enter a valid email, e.g. name@example.com.'
    if User.objects.filter(email__iexact=email).exists():
        return 'This email is already registered.'
    return ''


def check_password(password):
    if len(password) < 8:
        return 'Password must be at least 8 characters.'
    if not re.search('[A-Za-z]', password):
        return 'Password must contain a letter.'
    if not re.search(r'\d', password):
        return 'Password must contain a digit.'
    return ''


def check_birth_year(value):
    text = str(value).strip() if isinstance(value, (str, int)) and not isinstance(value, bool) else ''
    max_year = date.today().year - 10
    if not re.fullmatch(r'\d{4}', text):
        return 'Enter a 4-digit year, e.g. 1995.'
    if not 1920 <= int(text) <= max_year:
        return f'Year must be between 1920 and {max_year}.'
    return ''


# Данные пользователя для /api/me/.
def user_to_dict(user):
    profile = Profile.objects.filter(user=user).first()
    return {
        'username': user.username,
        'email': user.email,
        'birth_year': profile.birth_year if profile else None,
        'is_staff': user.is_staff,
    }


# POST /api/register/ — регистрация и сразу вход.
# Ошибки: 400 {"errors": {"поле": "текст"}}.
@require_POST
def register(request):
    data = read_json(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    username = text_field(data, 'username')
    email = text_field(data, 'email')
    password = data.get('password', '')
    password = password if isinstance(password, str) else ''
    birth_year = data.get('birth_year', '')

    errors = {
        'username': check_username(username),
        'email': check_email(email),
        'password': check_password(password),
        'birth_year': check_birth_year(birth_year),
    }
    errors = {name: message for name, message in errors.items() if message}
    if errors:
        return JsonResponse({'errors': errors}, status=400)

    try:
        with transaction.atomic():
            # create_user сохраняет пароль в виде хеша.
            user = User.objects.create_user(username=username, email=email, password=password)
            Profile.objects.create(user=user, birth_year=int(str(birth_year).strip()))
    except IntegrityError:
        # Кто-то успел занять это имя между проверкой и созданием.
        return JsonResponse({'errors': {'username': 'This username is already taken.'}}, status=400)

    login(request, user)
    return JsonResponse(user_to_dict(user), status=201)


# POST /api/login/ — вход по username и password.
@require_POST
def login_view(request):
    data = read_json(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    username = text_field(data, 'username')
    password = data.get('password', '')
    user = authenticate(request, username=username,
                        password=password if isinstance(password, str) else '')
    if user is None:
        return JsonResponse({'error': 'Wrong username or password'}, status=401)
    login(request, user)
    return JsonResponse(user_to_dict(user))


# POST /api/logout/ — выход.
@require_POST
def logout_view(request):
    logout(request)
    return JsonResponse({'ok': True})


# GET /api/me/ — данные вошедшего пользователя или 401.
@require_GET
def me(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not logged in'}, status=401)
    return JsonResponse(user_to_dict(request.user))
