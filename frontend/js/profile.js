// Профиль: данные вошедшего пользователя приходят с сервера (/api/me/).
function addLine(box, label, value) {
    const p = document.createElement('p');
    p.className = 'mb-1';
    p.textContent = label + ': ' + value; // textContent — без HTML-инъекций
    box.appendChild(p);
}

function showGuest(box) {
    const p = document.createElement('p');
    p.textContent = 'You are not logged in';
    const login = document.createElement('a');
    login.href = 'login.html';
    login.className = 'btn btn-dark me-2';
    login.textContent = 'Login';
    const register = document.createElement('a');
    register.href = 'register.html';
    register.className = 'btn btn-outline-dark';
    register.textContent = 'Register';
    box.append(p, login, register);
}

async function renderProfile() {
    const box = document.getElementById('profile-info');
    box.replaceChildren(createSpinner());
    const user = await pageReady;
    box.replaceChildren();

    if (user === null) {
        showGuest(box);
        return;
    }

    addLine(box, 'Username', user.username);
    addLine(box, 'Email', user.email || '—');
    addLine(box, 'Year of birth', user.birth_year || '—');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-outline-dark mt-3';
    button.textContent = 'Log out';
    button.addEventListener('click', logOut);
    box.appendChild(button);
}

renderProfile();
