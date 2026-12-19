# BookNest

Каталог книг: Django (JSON API, сессии, SQLite) + статичный frontend на HTML/JS/Bootstrap, который Django сам отдаёт в режиме разработки.

## Установка и запуск

```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install django
python manage.py migrate
python manage.py loaddata initial_data   # жанры, авторы и книги из catalog/fixtures/
python manage.py createsuperuser         # для входа в /admin/
python manage.py runserver
```

Сайт: http://127.0.0.1:8000/ · Админка: http://127.0.0.1:8000/admin/

## Страницы сайта

| Адрес | Описание |
|---|---|
| `/` (`index.html`) | Главная: 4 книги с лучшим рейтингом, переключатель дневной/ночной темы |
| `/catalog.html` | Каталог: поиск, фильтр по жанру, сортировка, поиск в Open Library |
| `/bookinfo.html?id=<id>` | Страница книги, отзывы и форма отзыва (для вошедших) |
| `/my-books.html` | Мои книги: список, добавление, удаление (только для вошедших) |
| `/register.html` | Регистрация |
| `/login.html` | Вход |
| `/profile.html` | Профиль и выход |
| `/about.html` | О проекте |
| `/collaboration.html` | Форма обратной связи (пока только проверка в браузере, никуда не отправляется) |
| `/admin/` | Админка Django |

## API

Ответы — JSON. Ошибка: `{"error": "текст"}` или `{"errors": {"поле": "текст"}}` (ошибки полей формы).
Все POST/DELETE-запросы требуют заголовок `X-CSRFToken` (значение cookie `csrftoken`, которую выдаёт `GET /api/csrf/`); без него — 403.

| Метод | Адрес | Описание | Ошибки |
|---|---|---|---|
| GET | `/api/csrf/` | Ставит cookie `csrftoken` | — |
| POST | `/api/register/` | Регистрация и вход: `username, email, password, birth_year` | 400 |
| POST | `/api/login/` | Вход: `username, password` | 400, 401 |
| POST | `/api/logout/` | Выход | — |
| GET | `/api/me/` | Текущий пользователь | 401 |
| GET | `/api/genres/` | Список жанров | — |
| GET | `/api/books/?q=&genre=&sort=` | Книги; поиск `q`, id жанра `genre`, `sort` = `title`/`year`/`rating` | — |
| GET | `/api/books/top/` | 4 книги с лучшим рейтингом | — |
| GET | `/api/books/<id>/` | Одна книга с описанием | 404 |
| GET | `/api/books/<id>/reviews/` | Отзывы книги | 404 |
| POST | `/api/books/<id>/reviews/` | Добавить отзыв: `rating` 1–5, `text` | 400, 401, 404 |
| GET | `/api/my-books/` | Мои книги | 401 |
| POST | `/api/my-books/` | Добавить книгу: `title, author_name, year, genre, cover, note, source` | 400, 401 |
| DELETE | `/api/my-books/<id>/` | Удалить свою книгу | 401, 404 |

Неизвестный адрес `/api/...` — 404 JSON, неверный метод — 405, неверный CSRF-токен — 403 JSON.
