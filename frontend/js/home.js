// Главная страница: 4 книги с самым высоким рейтингом в блоке Bestsellers (/api/books/top/).
const bestsellersList = document.getElementById('bestsellers-list');

async function loadBestsellers() {
    bestsellersList.replaceChildren(createSpinner());
    try {
        const books = await apiGet('/api/books/top/');
        bestsellersList.replaceChildren(...books.map(book => {
            const column = document.createElement('div');
            column.className = 'col';
            column.append(createBookCard(book));
            return column;
        }));
    } catch (error) {
        bestsellersList.replaceChildren(createErrorMessage('Could not load bestsellers. ' + error.message));
    }
}

loadBestsellers();
