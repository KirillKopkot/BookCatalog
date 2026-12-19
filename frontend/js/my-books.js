// Страница «My Books»: книги текущего пользователя хранятся на сервере (/api/my-books/).
const form = document.getElementById('book-form');
const bookList = document.getElementById('my-books-list');
const emptyMessage = document.getElementById('no-my-books');
const formStatus = document.getElementById('book-form-status');

// ---------- список ----------

const SOURCE_LABELS = { manual: 'Added manually', openlibrary: 'Open Library' };

function createMyBookCard(book) {
    const card = createElement('article', 'book-card');
    const cover = createElement('div', 'book-card__cover');
    if (book.cover) {
        const image = createElement('img', '');
        image.src = book.cover;
        image.alt = book.title;
        image.addEventListener('error', () => image.remove()); // остаётся заглушка
        cover.append(image);
    }

    const button = createElement('button', 'btn btn-dark btn-sm mt-2', 'Remove');
    button.type = 'button';
    button.setAttribute('aria-label', 'Remove ' + book.title);
    button.addEventListener('click', async () => {
        button.disabled = true;
        formStatus.textContent = '';
        try {
            await apiSend('/api/my-books/' + book.id + '/', 'DELETE');
        } catch (error) {
            // 404 — книги уже нет (например, удалена в другой вкладке): карточку всё равно убираем.
            if (error.status !== 404) {
                formStatus.textContent = 'Could not remove the book. ' + error.message;
                button.disabled = false;
                return;
            }
        }
        card.remove();
        emptyMessage.hidden = bookList.children.length > 0;
    });

    const body = createElement('div', 'book-card__body book-card__body--actions');
    body.append(
        createElement('p', 'book-card__title', book.title),
        createElement('p', 'book-card__author', book.author_name || 'Unknown author'),
        createElement('p', 'book-card__genre', book.year ? String(book.year) : 'Year unknown'),
        createElement('p', 'book-card__author', 'Source: ' + (SOURCE_LABELS[book.source] || book.source))
    );
    // Жанр и отзыв есть только у книг, добавленных через форму.
    if (book.genre) body.append(createElement('p', 'book-card__author', 'Genre: ' + book.genre));
    if (book.note) body.append(createElement('p', 'book-card__author fst-italic', book.note));
    body.append(button);

    card.append(cover, body);
    return card;
}

// Загружает список с сервера и показывает его.
async function showMyBooks() {
    bookList.replaceChildren(createSpinner());
    emptyMessage.hidden = true;
    try {
        const books = await apiGet('/api/my-books/');
        bookList.replaceChildren(...books.map(createMyBookCard));
        emptyMessage.hidden = books.length > 0;
    } catch (error) {
        bookList.replaceChildren(createErrorMessage('Could not load your books. ' + error.message));
    }
}

// ---------- форма «Add a book» ----------

// Каждая проверка возвращает текст ошибки или '', если всё верно.
const CHECKS = {
    title: value => value ? '' : 'Enter the title.',
    author: value => value ? '' : 'Enter the author.',
    year: value => {
        const currentYear = new Date().getFullYear();
        const valid = /^\d{1,4}$/.test(value) && Number(value) >= 1 && Number(value) <= currentYear;
        return valid ? '' : 'Enter a year from 1 to ' + currentYear + '.';
    },
    genre: value => value ? '' : 'Choose a genre.',
    review: value => value ? '' : 'Write a short review.'
};

function checkField(name) {
    const field = form.elements[name];
    const message = CHECKS[name](field.value.trim());
    field.classList.toggle('is-invalid', message !== '');
    field.setAttribute('aria-invalid', String(message !== ''));
    document.getElementById('book-' + name + '-error').textContent = message;
    return message === '';
}

function initForm() {
    // Жанры те же, что в каталоге: список приходит с сервера.
    apiGet('/api/genres/')
        .then(genres => {
            for (const genre of genres) {
                form.elements.genre.add(new Option(genre.name, genre.id));
            }
        })
        .catch(error => {
            formStatus.textContent = 'Could not load genres. ' + error.message;
        });

    for (const name in CHECKS) {
        form.elements[name].addEventListener('input', () => {
            formStatus.textContent = '';
            if (form.elements[name].classList.contains('is-invalid')) checkField(name);
        });
    }

    // Поля формы -> имена полей в ответе сервера.
    const SERVER_FIELDS = { title: 'title', author: 'author_name', year: 'year', genre: 'genre', review: 'note' };

    form.addEventListener('submit', async event => {
        event.preventDefault();

        const invalid = Object.keys(CHECKS).filter(name => !checkField(name));
        if (invalid.length > 0) {
            formStatus.textContent = '';
            form.elements[invalid[0]].focus();
            return;
        }

        const value = name => form.elements[name].value.trim();
        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        formStatus.textContent = '';
        try {
            const book = await apiSend('/api/my-books/', 'POST', {
                title: value('title'),
                author_name: value('author'),
                year: Number(value('year')),
                genre: Number(value('genre')),
                note: value('review'),
                cover: '',
                source: 'manual'
            });
            form.reset();
            formStatus.textContent = 'Book added.';
            bookList.querySelector('.alert')?.remove();
            bookList.prepend(createMyBookCard(book));
            emptyMessage.hidden = true;
        } catch (error) {
            // Ошибки по полям показываем под полями, остальные — в строке статуса.
            let shown = false;
            for (const name in SERVER_FIELDS) {
                const message = error.errors && error.errors[SERVER_FIELDS[name]];
                if (message) {
                    form.elements[name].classList.add('is-invalid');
                    document.getElementById('book-' + name + '-error').textContent = message;
                    shown = true;
                }
            }
            formStatus.textContent = shown ? '' : error.message;
        } finally {
            button.disabled = false;
        }
    });
}

pageReady.then(me => {
    user = me ? me.username : null;
    if (user === null) {
        document.getElementById('guest').hidden = false;
    } else {
        document.getElementById('member').hidden = false;
        initForm();
        showMyBooks();
    }
});
