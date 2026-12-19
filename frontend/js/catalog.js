// Страница каталога: поиск, фильтр по жанру и сортировка — всё делает сервер (/api/books/).
const searchInput = document.getElementById('search');
const genreSelect = document.getElementById('genre');
const sortSelect = document.getElementById('sort');
const bookGrid = document.getElementById('book-grid');
const noBooks = document.getElementById('no-books');

const SEARCH_DELAY = 300; // мс после последней введённой буквы
let searchTimer = null;
let requestNumber = 0;    // нужен, чтобы медленный старый ответ не затёр новый

// Жанры для списка загружаются с сервера; value — id жанра.
async function loadGenres() {
    try {
        const genres = await apiGet('/api/genres/');
        for (const genre of genres) {
            genreSelect.add(new Option(genre.name, genre.id));
        }
    } catch (error) {
        bookGrid.before(createErrorMessage('Could not load genres. ' + error.message));
    }
}

async function showBooks() {
    const number = ++requestNumber;

    const params = new URLSearchParams();
    const query = searchInput.value.trim();
    if (query) params.set('q', query);
    if (genreSelect.value) params.set('genre', genreSelect.value);
    params.set('sort', sortSelect.value);

    noBooks.hidden = true;
    bookGrid.replaceChildren(createSpinner());

    try {
        const books = await apiGet('/api/books/?' + params);
        if (number !== requestNumber) return;
        bookGrid.replaceChildren(...books.map(createBookCard));
        noBooks.hidden = books.length > 0;
    } catch (error) {
        if (number !== requestNumber) return;
        bookGrid.replaceChildren(createErrorMessage('Could not load books. ' + error.message));
    }
}

// Поиск отправляется через 300 мс после окончания ввода, а не на каждую букву.
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(showBooks, SEARCH_DELAY);
});
genreSelect.addEventListener('change', showBooks);
sortSelect.addEventListener('change', showBooks);

loadGenres();
showBooks();
