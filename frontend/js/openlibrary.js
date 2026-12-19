// Блок «Find more in Open Library»: поиск через публичный Open Library Search API.
// Использует createElement из js/render.js и apiGet/apiSend из js/api.js.
const OL_SEARCH_URL = 'https://openlibrary.org/search.json?limit=12&fields=key,title,author_name,first_publish_year,cover_i&q=';
const OL_COVER_URL = 'https://covers.openlibrary.org/b/id/';

const olForm = document.getElementById('ol-form');
const olInput = document.getElementById('ol-search');
const olHint = document.getElementById('ol-hint');
const olSpinner = document.getElementById('ol-spinner');
const olMessage = document.getElementById('ol-message');
const olGrid = document.getElementById('ol-grid');

const UNKNOWN_AUTHOR = 'Unknown author'; // сервер требует автора
let olLastRequest = 0; // ответ на устаревший запрос не должен перезаписать новый

// ---------- сохранение в My Books ----------

// Ключ книги для сравнения: так же сервер ищет повтор (название + автор, без учёта регистра).
function bookKey(title, author) {
    return (title + '|' + author).toLowerCase();
}

// Ключи книг, которые уже есть в My Books пользователя (заполняется перед показом результатов).
let savedKeys = new Set();

async function loadSavedKeys() {
    savedKeys = new Set();
    const user = await pageReady;
    if (user === null) return;
    try {
        const books = await apiGet('/api/my-books/');
        savedKeys = new Set(books.map(saved => bookKey(saved.title, saved.author_name)));
    } catch (error) {
        console.error(error); // без списка кнопки просто будут активны, повтор отклонит сервер
    }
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

    const key = bookKey(book.title, book.author || UNKNOWN_AUTHOR);
    if (savedKeys.has(key)) markAdded();

    button.addEventListener('click', async () => {
        note.replaceChildren();
        if (currentUser === null) {
            const link = createElement('a', '', 'Log in to save books');
            link.href = 'login.html';
            note.append(link);
            return;
        }
        button.disabled = true;
        try {
            await apiSend('/api/my-books/', 'POST', {
                title: book.title,
                author_name: book.author || UNKNOWN_AUTHOR,
                year: book.year,
                cover: book.cover,
                source: 'openlibrary'
            });
            savedKeys.add(key);
            markAdded();
        } catch (error) {
            if (error.message === 'Already in My Books') {
                savedKeys.add(key);
                markAdded();
            } else {
                note.textContent = 'Could not save the book. ' + (error.errors ? 'Its data is not valid.' : error.message);
                button.disabled = false;
            }
        }
    });

    const body = createElement('div', 'book-card__body book-card__body--actions');
    body.append(
        createElement('p', 'book-card__title', book.title),
        createElement('p', 'book-card__author', book.author || UNKNOWN_AUTHOR),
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

        await loadSavedKeys();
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
