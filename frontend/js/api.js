// Обёртки над fetch для запросов к серверу Django (/api/...).
// Обе функции возвращают разобранный JSON, а при ошибке выбрасывают Error
// с текстом из поля error ответа (или общим сообщением, если его нет).

// Возвращает значение cookie по имени (нужно для csrftoken) или пустую строку.
function getCookie(name) {
    for (const part of document.cookie.split('; ')) {
        const [key, ...value] = part.split('=');
        if (key === name) return decodeURIComponent(value.join('='));
    }
    return '';
}

// Понятный текст для ответа без поля error (например, 405 или 500 от сервера).
function statusMessage(status) {
    if (status === 401) return 'Please log in first.';
    if (status === 403) return 'Access denied. Reload the page and try again.';
    if (status === 404) return 'Not found.';
    if (status === 405) return 'This action is not allowed.';
    if (status >= 500) return 'Server error. Try again later.';
    return 'Request failed (' + status + ')';
}

// Разбирает ответ: при коде не 2xx бросает Error с текстом ошибки сервера.
async function parseResponse(response) {
    let data = null;
    try {
        data = await response.json();
    } catch (error) {
        // Ответ без JSON (например, пустой или страница ошибки) — data остаётся null.
    }
    if (!response.ok) {
        const error = new Error((data && data.error) || statusMessage(response.status));
        error.status = response.status;           // код ответа, например 401
        error.errors = (data && data.errors) || null; // ошибки по полям (регистрация)
        throw error;
    }
    return data;
}

// Выполняет запрос; сетевые сбои превращает в понятное сообщение.
async function request(url, options) {
    let response;
    try {
        response = await fetch(url, options);
    } catch (error) {
        throw new Error('Cannot reach the server. Check your connection and try again.');
    }
    return parseResponse(response);
}

// GET-запрос. Пример: apiGet('/api/books/?genre=2')
function apiGet(url) {
    return request(url, { headers: { 'Accept': 'application/json' } });
}

// Запрос с JSON-телом (POST, PUT, PATCH, DELETE) и заголовком X-CSRFToken.
function apiSend(url, method, data) {
    return request(url, {
        method,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify(data)
    });
}

// Крутилка Bootstrap для времени загрузки.
function createSpinner() {
    const wrapper = document.createElement('div');
    wrapper.className = 'text-center py-4';
    wrapper.innerHTML = '<div class="spinner-border" role="status">' +
        '<span class="visually-hidden">Loading...</span></div>';
    return wrapper;
}

// Сообщение об ошибке (Bootstrap alert); текст ставится через textContent.
function createErrorMessage(text) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-danger';
    alert.setAttribute('role', 'alert');
    alert.textContent = text;
    return alert;
}

// ---------- Сессия и шапка ----------

// Ставит cookie csrftoken (нужна для POST-запросов).
function loadCsrf() {
    return apiGet('/api/csrf/');
}

// Возвращает вошедшего пользователя {username, email, birth_year, is_staff} или null.
async function loadMe() {
    try {
        return await apiGet('/api/me/');
    } catch (error) {
        if (error.status === 401) return null;
        throw error;
    }
}

// Создаёт пункт меню: ссылку или (если href не задан) кнопку.
function createNavItem(text, href, onClick) {
    const item = document.createElement('li');
    item.className = 'nav-item';
    const link = document.createElement(href ? 'a' : 'button');
    link.className = 'nav-link' + (href ? '' : ' btn btn-link');
    link.textContent = text;
    if (href) {
        link.href = href;
        if (window.location.pathname.endsWith('/' + href)) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    } else {
        link.type = 'button';
        link.addEventListener('click', onClick);
    }
    item.append(link);
    return item;
}

// Выход: запрос на сервер и переход на главную.
async function logOut() {
    try {
        await apiSend('/api/logout/', 'POST', {});
        window.location.href = 'index.html';
    } catch (error) {
        document.querySelector('main').prepend(createErrorMessage('Could not log out. ' + error.message));
    }
}

// Заполняет правую часть шапки (<ul id="auth-nav">):
// гость видит Login и Register, вошедший — своё имя (ссылка на профиль) и Log out.
function renderAuthNav(user) {
    const nav = document.getElementById('auth-nav');
    if (!nav) return;
    if (user) {
        nav.replaceChildren(
            createNavItem(user.username, 'profile.html'),
            createNavItem('Log out', '', logOut)
        );
    } else {
        nav.replaceChildren(
            createNavItem('Login', 'login.html'),
            createNavItem('Register', 'register.html')
        );
    }
}

// Пользователь, уже полученный с сервера (null — гость или ещё не загружен).
let currentUser = null;

// Вызывается на каждой странице: ставит csrf-cookie, узнаёт пользователя и рисует шапку.
// Возвращает промис с пользователем (или null) — страницам он нужен, чтобы не спрашивать второй раз.
async function initPage() {
    let user = null;
    try {
        await loadCsrf();
        user = await loadMe();
    } catch (error) {
        // Сервер недоступен: страница работает как для гостя.
    }
    currentUser = user;
    renderAuthNav(user);
    return user;
}

const pageReady = initPage();
