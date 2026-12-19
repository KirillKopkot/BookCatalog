// Читает пользователя, которого сохранил register.js
function loadUser() {
    try {
        let user = JSON.parse(localStorage.getItem('userProfile'));
        return user && typeof user.username === 'string' ? user : null;
    } catch (e) {
        return null;
    }
}

function addLine(box, label, value) {
    let p = document.createElement('p');
    p.className = 'mb-1';
    p.textContent = label + ': ' + value; // textContent — без HTML-инъекций
    box.appendChild(p);
}

function renderProfile() {
    let box = document.getElementById('profile-info');
    box.textContent = '';
    let user = loadUser();

    if (user === null) {
        let p = document.createElement('p');
        p.textContent = 'You are not registered';
        let a = document.createElement('a');
        a.href = 'register.html';
        a.className = 'btn btn-dark';
        a.textContent = 'Register';
        box.append(p, a);
        return;
    }

    addLine(box, 'Username', user.username);
    addLine(box, 'Email', user.email || '—');
    addLine(box, 'Year of birth', user.birthYear || '—');

    let btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-outline-dark mt-3';
    btn.textContent = 'Log out';
    btn.addEventListener('click', function () {
        localStorage.removeItem('userProfile');
        renderProfile();
    });
    box.appendChild(btn);
}

renderProfile();
