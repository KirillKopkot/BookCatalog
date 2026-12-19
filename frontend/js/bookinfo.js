// Страница книги: id берётся из адреса (bookinfo.html?id=3), книга — из BOOKS.
const id = new URLSearchParams(window.location.search).get('id');
const book = BOOKS.find(item => String(item.id) === id);

function showBook() {
    document.title = book.title + ' — BookNest';
    document.getElementById('book-title').textContent = book.title;
    document.getElementById('book-author').textContent = book.author;
    document.getElementById('book-genre').textContent = book.genre;
    document.getElementById('book-year').textContent = book.year;
    document.getElementById('book-description').textContent = book.description;

    // Звёзды закрашиваются пропорционально рейтингу: 4.5 из 5 — это 90% ширины.
    document.getElementById('book-stars').style.setProperty('--rating', book.rating);
    document.getElementById('book-stars').setAttribute('aria-label', book.rating + ' out of 5');
    document.getElementById('book-rating').textContent = book.rating.toFixed(1);

    // Без обложки остаётся серая заглушка.
    if (book.cover) {
        const image = document.createElement('img');
        image.src = book.cover;
        image.alt = book.title;
        document.getElementById('book-cover').append(image);
    }

    document.getElementById('book').hidden = false;
}

if (book) {
    showBook();
} else {
    document.title = 'Book not found — BookNest';
    document.getElementById('not-found').hidden = false;
}

// ---------- Форма «Add review» ----------
const form = document.getElementById('review-form');
const fields = [form.elements.name, form.elements.rating, form.elements.text];
const status = document.getElementById('review-status');

// Помечает пустые поля; значение из одних пробелов считается пустым.
function checkField(field) {
    const valid = field.value.trim() !== '';
    field.classList.toggle('is-invalid', !valid);
    field.setAttribute('aria-invalid', String(!valid));
    return valid;
}

for (const field of fields) {
    field.addEventListener('input', () => {
        status.textContent = '';
        if (field.classList.contains('is-invalid')) checkField(field);
    });
}

form.addEventListener('submit', event => {
    event.preventDefault();

    const invalid = fields.filter(field => !checkField(field));
    if (invalid.length > 0) {
        status.textContent = '';
        invalid[0].focus();
        return;
    }

    const [name, rating, text] = fields.map(field => field.value.trim());
    // Пока только вывод в консоль; сохранение в базу появится на шаге с Django.
    console.log('New review:', { bookId: book.id, name, rating: Number(rating), text });
    form.reset();
    status.textContent = 'Review received. It is not saved yet.';
});
