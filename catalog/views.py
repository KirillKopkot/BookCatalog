from django.db.models import Q
from django.http import JsonResponse

from .models import Book, Genre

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
