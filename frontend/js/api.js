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

// Разбирает ответ: при коде не 2xx бросает Error с текстом ошибки сервера.
async function parseResponse(response) {
    let data = null;
    try {
        data = await response.json();
    } catch (error) {
        // Ответ без JSON (например, пустой или страница ошибки) — data остаётся null.
    }
    if (!response.ok) {
        throw new Error((data && data.error) || 'Request failed (' + response.status + ')');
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
