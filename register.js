function byId(id) { return document.getElementById(id); }

// Показывает (или убирает, если msg пустой) ошибку рядом с полем
function setError(name, msg) {
    byId(name + '-err').textContent = msg;
    byId('f-' + name).classList.toggle('is-error', msg !== '');
}

// Каждая проверка возвращает текст ошибки или '' если всё верно
function validateUsername() {
    let name = byId('username').value.trim();
    if (name.length < 2) return 'Username must be at least 2 characters.';
    return '';
}

function validatePassword() {
    if (byId('password').value === '') return 'Enter a password.';
    return '';
}

function validateConfirm() {
    if (byId('confirm').value !== byId('password').value) return 'Passwords do not match.';
    return '';
}

function validateYear() {
    let text = byId('year').value.trim();
    let currentYear = new Date().getFullYear();
    if (!/^\d{4}$/.test(text)) return 'Enter a 4-digit year, e.g. 1995.';
    let year = Number(text);
    if (year < 1900 || year > currentYear) return 'Enter a real year of birth.';
    if (currentYear - year <= 18) return 'You must be over 18 years old.';
    return '';
}

function validatePhoto() {
    let files = byId('photo').files;
    if (files.length === 0) return 'Upload your photo.';
    if (!files[0].type.startsWith('image/')) return 'The file must be an image.';
    return '';
}

function validateAbout() {
    let words = byId('about').value.trim().split(/\s+/).filter(Boolean);
    if (words.length < 30) return 'Write at least 30 words (now ' + words.length + ').';
    return '';
}

let CHECKS = {
    username: validateUsername,
    password: validatePassword,
    confirm: validateConfirm,
    year: validateYear,
    photo: validatePhoto,
    about: validateAbout
};

function validateAll() {
    let ok = true;
    for (let name in CHECKS) {
        let msg = CHECKS[name]();
        setError(name, msg);
        if (msg !== '') ok = false;
    }
    return ok;
}

byId('reg-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (validateAll()) {
        alert('Registration successful! Welcome, ' + byId('username').value.trim() + '.');
    }
});

// Ошибка поля убирается, как только его исправили
for (let name in CHECKS) {
    let eventName = name === 'photo' ? 'change' : 'input';
    byId(name).addEventListener(eventName, function () {
        if (byId(name + '-err').textContent !== '') setError(name, CHECKS[name]());
        // пароль изменился — подтверждение нужно перепроверить
        if (name === 'password' && byId('confirm-err').textContent !== '') setError('confirm', validateConfirm());
    });
}
