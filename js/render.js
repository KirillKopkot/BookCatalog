// Отрисовка книг. Данные берутся из массива BOOKS (js/books-data.js);
// позже он будет заменён на запрос fetch к серверу Django.

// Создаёт элемент с классами и текстом (textContent не выполняет HTML из данных).
function createElement(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
}

// Возвращает карточку книги: ссылку на bookinfo.html?id=<id>.
function createBookCard(book) {
    const card = createElement('a', 'book-card');
    card.href = 'bookinfo.html?id=' + encodeURIComponent(book.id);

    const cover = createElement('div', 'book-card__cover');
    if (book.cover) {
        const image = createElement('img', '');
        image.src = book.cover;
        image.alt = book.title;
        cover.append(image);
    }

    const body = createElement('div', 'book-card__body');
    body.append(
        createElement('p', 'book-card__title', book.title),
        createElement('p', 'book-card__author', book.author),
        createElement('p', 'book-card__genre', book.genre)
    );

    card.append(cover, body);
    return card;
}
