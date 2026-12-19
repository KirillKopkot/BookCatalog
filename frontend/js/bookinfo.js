// Страница книги: id берётся из адреса (bookinfo.html?id=3), книга — с сервера (/api/books/<id>/).
const id = new URLSearchParams(window.location.search).get('id');
let book = null;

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

// Показывает блок с сообщением вместо книги; title — заголовок, message — пояснение (необязательно).
function showProblem(title, message) {
    document.title = title + ' — BookNest';
    document.getElementById('not-found-title').textContent = title;
    const text = document.getElementById('not-found-message');
    text.textContent = message || '';
    text.hidden = !message;
    document.getElementById('not-found').hidden = false;
}

async function loadBook() {
    try {
        if (!/^\d+$/.test(id || '')) throw new Error('Book not found');
        book = await apiGet('/api/books/' + id + '/');
        showBook();
        loadReviews();
        showReviewForm();
    } catch (error) {
        if (error.status === 404 || error.message === 'Book not found') {
            showProblem('Book not found');
        } else {
            showProblem('Could not load the book', error.message);
        }
    } finally {
        document.getElementById('book-loading').hidden = true;
    }
}

loadBook();

// ---------- Отзывы ----------
const reviewsList = document.getElementById('reviews-list');

// Карточка одного отзыва. Весь текст ставится через textContent.
function createReviewCard(review) {
    const card = createElement('article', 'card border-bk-yellow bg-bk-card mb-3');
    const body = createElement('div', 'card-body');
    const stars = createElement('p', 'mb-1', '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating));
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', review.rating + ' out of 5');
    const date = new Date(review.created_at).toLocaleDateString();
    body.append(
        createElement('h3', 'fs-6 fw-bold mb-1', review.username),
        stars,
        createElement('p', 'mb-1', review.text),
        createElement('p', 'text-secondary small mb-0', date)
    );
    card.append(body);
    return card;
}

function showNoReviews() {
    reviewsList.replaceChildren(createElement('p', 'text-secondary', 'No reviews yet. Be the first!'));
}

async function loadReviews() {
    reviewsList.replaceChildren(createSpinner());
    try {
        const reviews = await apiGet('/api/books/' + book.id + '/reviews/');
        if (reviews.length === 0) {
            showNoReviews();
        } else {
            reviewsList.replaceChildren(...reviews.map(createReviewCard));
        }
    } catch (error) {
        reviewsList.replaceChildren(createErrorMessage('Could not load reviews. ' + error.message));
    }
}

// ---------- Форма «Add review» ----------
const form = document.getElementById('review-form');
const ratingField = form.elements.rating;
const textField = form.elements.text;
const status = document.getElementById('review-status');

// Гостю вместо формы показывается ссылка на вход.
async function showReviewForm() {
    const user = await pageReady;
    form.hidden = user === null;
    document.getElementById('review-login').hidden = user !== null;
}

// Показывает или снимает ошибку у поля; пустой message — поле верное.
function setFieldError(field, message) {
    field.classList.toggle('is-invalid', message !== '');
    field.setAttribute('aria-invalid', String(message !== ''));
    if (message) document.getElementById(field.id + '-error').textContent = message;
}

function checkRating() {
    const message = ratingField.value === '' ? 'Choose a rating.' : '';
    setFieldError(ratingField, message);
    return message === '';
}

function checkText() {
    const message = textField.value.trim() === '' ? 'Write your review.' : '';
    setFieldError(textField, message);
    return message === '';
}

for (const [field, check] of [[ratingField, checkRating], [textField, checkText]]) {
    field.addEventListener('input', () => {
        status.textContent = '';
        if (field.classList.contains('is-invalid')) check();
    });
}

form.addEventListener('submit', async event => {
    event.preventDefault();

    const validRating = checkRating();
    const validText = checkText();
    if (!validRating || !validText) {
        status.textContent = '';
        (validRating ? textField : ratingField).focus();
        return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = '';
    try {
        const review = await apiSend('/api/books/' + book.id + '/reviews/', 'POST', {
            rating: Number(ratingField.value),
            text: textField.value.trim()
        });
        // Новый отзыв — наверх списка, без перезагрузки страницы.
        if (reviewsList.querySelector('article') === null) reviewsList.replaceChildren();
        reviewsList.prepend(createReviewCard(review));
        form.reset();
        status.textContent = 'Review added.';
    } catch (error) {
        // Ошибки по полям сервер присылает в error.errors.
        if (error.errors && error.errors.rating) setFieldError(ratingField, error.errors.rating);
        if (error.errors && error.errors.text) setFieldError(textField, error.errors.text);
        status.textContent = error.errors ? '' : error.message;
    } finally {
        button.disabled = false;
    }
});
