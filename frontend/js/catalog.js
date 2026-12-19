// Страница каталога: поиск, фильтр по жанру и сортировка книг из BOOKS.
const searchInput = document.getElementById('search');
const genreSelect = document.getElementById('genre');
const sortSelect = document.getElementById('sort');
const bookGrid = document.getElementById('book-grid');
const noBooks = document.getElementById('no-books');

const SORTERS = {
    title: (a, b) => a.title.localeCompare(b.title),
    year: (a, b) => b.year - a.year,       // сначала новые
    rating: (a, b) => b.rating - a.rating  // сначала с высоким рейтингом
};

// Жанры в списке берутся из самих данных.
for (const genre of [...new Set(BOOKS.map(book => book.genre))].sort()) {
    genreSelect.add(new Option(genre, genre));
}

function showBooks() {
    const query = searchInput.value.trim().toLowerCase();
    const genre = genreSelect.value;

    const found = BOOKS
        .filter(book => genre === 'All' || book.genre === genre)
        .filter(book => book.title.toLowerCase().includes(query) ||
                        book.author.toLowerCase().includes(query))
        .sort(SORTERS[sortSelect.value]);

    bookGrid.replaceChildren(...found.map(createBookCard));
    noBooks.hidden = found.length > 0;
}

searchInput.addEventListener('input', showBooks);
genreSelect.addEventListener('change', showBooks);
sortSelect.addEventListener('change', showBooks);
showBooks();
