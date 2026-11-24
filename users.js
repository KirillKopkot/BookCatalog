// Загрузка пользователей из REST API через fetch() + async/await
const API_URL = 'https://jsonplaceholder.typicode.com/users';

function byId(id) {
    return document.getElementById(id);
}

// Показать список: каждый пользователь в своей карточке (только textContent)
function renderUsers(container, users) {
    container.textContent = ''; // очистка -> повторный клик не дублирует карточки
    let list = document.createElement('div');
    list.className = 'users-list';
    for (let i = 0; i < users.length; i++) {
        let card = document.createElement('div');
        card.className = 'user-card';

        let name = document.createElement('h3');
        name.textContent = users[i].name;
        let username = document.createElement('p');
        username.textContent = 'Username: ' + users[i].username;
        let email = document.createElement('p');
        email.textContent = 'Email: ' + users[i].email;

        card.appendChild(name);
        card.appendChild(username);
        card.appendChild(email);
        list.appendChild(card);
    }
    container.appendChild(list);
}

async function loadUsers() {
    let output = byId('users-output');
    let button = byId('load-users');
    output.textContent = 'Loading users...';
    button.disabled = true;
    try {
        // Отправляем GET-запрос
        let response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('server responded with status ' + response.status);
        }
        // Преобразуем ответ в JSON
        let users = await response.json();
        // Показываем пользователей
        renderUsers(output, users);
    } catch (err) {
        output.textContent = '';
        let msg = document.createElement('div');
        msg.className = 'users-error';
        msg.textContent = 'Failed to load users: ' + err.message;
        output.appendChild(msg);
    } finally {
        button.disabled = false;
    }
}

byId('load-users').addEventListener('click', loadUsers);
