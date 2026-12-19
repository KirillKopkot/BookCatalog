function byId(id) { return document.getElementById(id); }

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

// Поля формы -> имена полей в ответе сервера (у года они разные).
const SERVER_FIELDS = { username: 'username', email: 'email', password: 'password', year: 'birth_year' };

// Показывает ошибку сервера под нужным полем.
function showServerError(name, message) {
    byId(name + '-err').textContent = message;
    byId(name).classList.add('is-invalid');
    byId(name).classList.remove('is-valid');
}

// Проверка при отправке: сначала те же проверки в браузере, затем запрос на сервер.
byId('reg-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!validateAll()) return;

    const button = byId('reg-form').querySelector('button[type="submit"]');
    const formError = byId('form-error');
    formError.hidden = true;
    button.disabled = true;

    try {
        await pageReady; // csrf-cookie уже поставлена
        await apiSend('/api/register/', 'POST', {
            username: byId('username').value.trim(),
            email: byId('email').value.trim(),
            password: byId('password').value,
            birth_year: byId('year').value.trim()
        });
        window.location.href = 'profile.html'; // сервер уже выполнил вход
    } catch (error) {
        let shown = false;
        for (const name in SERVER_FIELDS) {
            const message = error.errors && error.errors[SERVER_FIELDS[name]];
            if (message) {
                showServerError(name, message);
                shown = true;
            }
        }
        if (shown) {
            document.querySelector('#reg-form .is-invalid').focus();
        } else {
            formError.textContent = error.message;
            formError.hidden = false;
        }
        button.disabled = false;
    }
});
