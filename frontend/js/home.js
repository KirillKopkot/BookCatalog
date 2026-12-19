// Главная страница: 4 книги с самым высоким рейтингом в блоке Bestsellers.
const bestsellers = [...BOOKS].sort((a, b) => b.rating - a.rating).slice(0, 4);

document.getElementById('bestsellers-list').append(...bestsellers.map(book => {
    const column = document.createElement('div');
    column.className = 'col';
    column.append(createBookCard(book));
    return column;
}));
