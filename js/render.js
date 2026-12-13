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
    const card = createElement('a', 'card h-100 text-decoration-none text-reset border-bk-yellow bg-bk-card');
    card.href = 'bookinfo.html?id=' + encodeURIComponent(book.id);

    const cover = createElement('div', 'ratio ratio-1x1 card-img-top bg-secondary-subtle');
    if (book.cover) {
        const image = createElement('img', 'object-fit-contain');
        image.src = book.cover;
        image.alt = book.title;
        cover.append(image);
    }

    const body = createElement('div', 'card-body');
    body.append(
        createElement('p', 'card-title fw-bold', book.title),
        createElement('p', 'card-subtitle mb-1 small', book.author),
        createElement('p', 'card-text small text-bk-green', book.genre)
    );

    card.append(cover, body);
    return card;
}
