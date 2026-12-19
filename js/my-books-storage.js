// Списки «My Books» в localStorage, отдельно для каждого username.
// Общий код для catalog.html и my-books.html.
// На шаге с Django книги будут храниться в базе и приходить через fetch
// только для вошедшего пользователя.

// Текущий пользователь — профиль, который сохраняет register.js.
function getCurrentUser() {
    try {
        const profile = JSON.parse(localStorage.getItem('userProfile'));
        return profile && typeof profile.username === 'string' ? profile.username : null;
    } catch (error) {
        return null;
    }
}

function loadMyBooks(user) {
    try {
        const books = JSON.parse(localStorage.getItem('myBooks:' + user));
        return Array.isArray(books) ? books : [];
    } catch (error) {
        return [];
    }
}

function storeMyBooks(user, books) {
    localStorage.setItem('myBooks:' + user, JSON.stringify(books));
}

function isSameBook(a, b) {
    return a.title === b.title && a.author === b.author && a.year === b.year;
}
