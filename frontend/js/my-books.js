// Страница «My Books»: книги, которые добавил текущий пользователь.
// Списки хранятся в localStorage (js/my-books-storage.js).
// На шаге с Django книги будут храниться в базе и приходить через fetch
// только для вошедшего пользователя.
let user = null; // username вошедшего пользователя (из /api/me/)
const form = document.getElementById('book-form');
const bookList = document.getElementById('my-books-list');
const emptyMessage = document.getElementById('no-my-books');
const formStatus = document.getElementById('book-form-status');

// ---------- список ----------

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
    button.addEventListener('click', () => {
        // Список читается заново: его могли изменить в другой вкладке.
        storeMyBooks(user, loadMyBooks(user).filter(saved => !isSameBook(saved, book)));
        formStatus.textContent = '';
        showMyBooks();
    });

    const body = createElement('div', 'book-card__body book-card__body--actions');
    body.append(
        createElement('p', 'book-card__title', book.title),
        createElement('p', 'book-card__author', book.author || 'Unknown author'),
        createElement('p', 'book-card__genre', book.year ? String(book.year) : 'Year unknown'),
        createElement('p', 'book-card__author', 'Source: ' + book.source)
    );
    // Жанр и отзыв есть только у книг, добавленных через форму.
    if (book.genre) body.append(createElement('p', 'book-card__author', 'Genre: ' + book.genre));
    if (book.review) body.append(createElement('p', 'book-card__author fst-italic', book.review));
    body.append(button);

    card.append(cover, body);
    return card;
}

function showMyBooks() {
    const books = loadMyBooks(user);
    bookList.replaceChildren(...books.map(createMyBookCard));
    emptyMessage.hidden = books.length > 0;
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
                form.elements.genre.add(new Option(genre.name, genre.name));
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

    form.addEventListener('submit', event => {
        event.preventDefault();

        const invalid = Object.keys(CHECKS).filter(name => !checkField(name));
        if (invalid.length > 0) {
            formStatus.textContent = '';
            form.elements[invalid[0]].focus();
            return;
        }

        const value = name => form.elements[name].value.trim();
        const book = {
            title: value('title'),
            author: value('author'),
            year: Number(value('year')),
            genre: value('genre'),
            review: value('review'),
            cover: '',
            source: 'Added manually'
        };

        const books = loadMyBooks(user);
        if (books.some(saved => isSameBook(saved, book))) {
            formStatus.textContent = 'This book is already in your list.';
            return;
        }
        storeMyBooks(user, [...books, book]);
        form.reset();
        formStatus.textContent = 'Book added.';
        showMyBooks();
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
