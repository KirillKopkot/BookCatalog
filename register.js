function byId(id) { return document.getElementById(id); }

const PROFILE_KEY = 'userProfile';

// Каждая функция проверки возвращает текст ошибки или '' если всё верно
function validateUsername() {
    if (byId('username').value.trim().length < 3) return 'Username must be at least 3 characters.';
    return '';
}

function validateEmail() {
    let email = byId('email').value.trim();
    if (email === '') return 'Enter your email.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'Enter a valid email, e.g. name@example.com.';
    return '';
}

function validatePassword() {
    let password = byId('password').value;
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Za-z]/.test(password)) return 'Password must contain a letter.';
    if (!/\d/.test(password)) return 'Password must contain a digit.';
    return '';
}

function validateConfirm() {
    if (byId('confirm').value === '') return 'Repeat the password.';
    if (byId('confirm').value !== byId('password').value) return 'Passwords do not match.';
    return '';
}

function validateYear() {
    let text = byId('year').value.trim();
    let maxYear = new Date().getFullYear() - 10;
    if (!/^\d{4}$/.test(text)) return 'Enter a 4-digit year, e.g. 1995.';
    let year = Number(text);
    if (year < 1920 || year > maxYear) return 'Year must be between 1920 and ' + maxYear + '.';
    return '';
}

let CHECKS = {
    username: validateUsername,
    email: validateEmail,
    password: validatePassword,
    confirm: validateConfirm,
    year: validateYear
};

// Bootstrap: is-invalid + invalid-feedback при ошибке, is-valid если всё верно
function checkField(name) {
    let msg = CHECKS[name]();
    let input = byId(name);
    byId(name + '-err').textContent = msg;
    input.classList.toggle('is-invalid', msg !== '');
    input.classList.toggle('is-valid', msg === '');
    return msg === '';
}

function validateAll() {
    let ok = true;
    for (let name in CHECKS) {
        if (!checkField(name)) ok = false;
    }
    return ok;
}

// Проверка при вводе
for (let name in CHECKS) {
    byId(name).addEventListener('input', function () {
        checkField(name);
        // пароль изменился — подтверждение нужно перепроверить
        if (name === 'password' && byId('confirm').value !== '') checkField('confirm');
    });
}

// Проверка при отправке
byId('reg-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateAll()) return;

    // Пароль в localStorage не кладём: хранить его нужно только на сервере.
    let user = {
        username: byId('username').value.trim(),
        email: byId('email').value.trim(),
        birthYear: Number(byId('year').value.trim())
    };

    // TODO (шаг с Django): здесь будет fetch POST на сервер, например
    // fetch('/api/register/', { method: 'POST', headers: {'Content-Type': 'application/json'},
    //     body: JSON.stringify({...user, password: byId('password').value}) })
    // Пока сохраняем пользователя в localStorage.
    localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
    window.location.href = 'profile.html';
});
