// Блок «Find more in Open Library»: поиск через публичный Open Library Search API.
// Использует createElement из js/render.js.
const OL_SEARCH_URL = 'https://openlibrary.org/search.json?limit=12&fields=key,title,author_name,first_publish_year,cover_i&q=';
const OL_COVER_URL = 'https://covers.openlibrary.org/b/id/';

const olForm = document.getElementById('ol-form');
const olInput = document.getElementById('ol-search');
const olHint = document.getElementById('ol-hint');
const olSpinner = document.getElementById('ol-spinner');
const olMessage = document.getElementById('ol-message');
const olGrid = document.getElementById('ol-grid');

let olLastRequest = 0; // ответ на устаревший запрос не должен перезаписать новый

// ---------- сохранение в My Books ----------

// Текущий пользователь — профиль, который сохраняет register.js.
function getCurrentUser() {
    try {
        const profile = JSON.parse(localStorage.getItem('userProfile'));
        return profile && typeof profile.username === 'string' ? profile.username : null;
    } catch (error) {
        return null;
    }
}

// У каждого пользователя свой список: myBooks:<username>.
function loadMyBooks(user) {
    try {
        const books = JSON.parse(localStorage.getItem('myBooks:' + user));
        return Array.isArray(books) ? books : [];
    } catch (error) {
        return [];
    }
}

function isSameBook(a, b) {
    return a.title === b.title && a.author === b.author && a.year === b.year;
}

// Возвращает false, если пользователь не зарегистрирован.
function saveToMyBooks(book) {
    const user = getCurrentUser();
    if (user === null) return false;

    // На шаге с Django здесь будет fetch POST на сервер вместо localStorage.
    const books = loadMyBooks(user);
    if (!books.some(saved => isSameBook(saved, book))) {
        books.push(book);
        localStorage.setItem('myBooks:' + user, JSON.stringify(books));
    }
    return true;
}

// ---------- карточки результатов ----------

function createOpenLibraryCard(doc) {
    const book = {
        title: doc.title,
        author: (doc.author_name || []).join(', '),
        year: doc.first_publish_year || null,
        cover: doc.cover_i ? OL_COVER_URL + doc.cover_i + '-M.jpg' : '',
        source: 'Open Library'
    };

    const card = createElement('article', 'book-card');
    const cover = createElement('div', 'book-card__cover');
    if (book.cover) {
        const image = createElement('img', '');
        image.src = book.cover;
        image.alt = book.title;
        // Если обложка не загрузилась, остаётся серая заглушка.
        image.addEventListener('error', () => image.remove());
        cover.append(image);
    }

    const button = createElement('button', 'btn btn-dark btn-sm mt-2', 'Add to My Books');
    button.type = 'button';
    const note = createElement('p', 'book-card__note');
    note.setAttribute('role', 'status');

    function markAdded() {
        button.textContent = 'Added';
        button.disabled = true;
    }

    const user = getCurrentUser();
    if (user !== null && loadMyBooks(user).some(saved => isSameBook(saved, book))) markAdded();

    button.addEventListener('click', () => {
        if (saveToMyBooks(book)) {
            markAdded();
        } else {
            note.textContent = 'Register to save books';
        }
    });

    const body = createElement('div', 'book-card__body');
    body.append(
        createElement('p', 'book-card__title', book.title),
        createElement('p', 'book-card__author', book.author || 'Unknown author'),
        createElement('p', 'book-card__genre', book.year ? String(book.year) : 'Year unknown'),
        button,
        note
    );

    card.append(cover, body);
    return card;
}

// ---------- поиск ----------

async function searchOpenLibrary(query) {
    const request = ++olLastRequest;
    olGrid.replaceChildren();
    olHint.hidden = true;
    olMessage.textContent = '';
    olSpinner.hidden = false;

    try {
        const response = await fetch(OL_SEARCH_URL + encodeURIComponent(query),
            { signal: AbortSignal.timeout(20000) }); // чтобы spinner не крутился вечно
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        if (request !== olLastRequest) return;

        olGrid.replaceChildren(...data.docs.map(createOpenLibraryCard));
        if (data.docs.length === 0) olMessage.textContent = 'No books found';
    } catch (error) {
        if (request !== olLastRequest) return;
        console.error(error);
        olMessage.textContent = 'Could not load books, try again later';
    }
    olSpinner.hidden = true;
}

olForm.addEventListener('submit', event => {
    event.preventDefault();
    const query = olInput.value.trim();
    // API отвечает ошибкой на запросы короче 3 символов.
    if (query.length < 3) {
        olLastRequest++; // отменяет показ результатов предыдущего запроса
        olGrid.replaceChildren();
        olHint.hidden = true;
        olSpinner.hidden = true;
        olMessage.textContent = 'Type at least 3 characters';
        return;
    }
    searchOpenLibrary(query);
});
