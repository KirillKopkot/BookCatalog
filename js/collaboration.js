function byId(id) { return document.getElementById(id); }

// Каждая проверка возвращает текст ошибки или ''
function validateName() {
    return byId('name').value.trim().length < 2 ? 'Enter your name (at least 2 characters).' : '';
}

function validateEmail() {
    let email = byId('email').value.trim();
    if (email === '') return 'Enter your email.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Enter a valid email, e.g. name@example.com.';
}

function validateSubject() {
    return byId('subject').value.trim().length < 3 ? 'Enter a subject (at least 3 characters).' : '';
}

function validateMessage() {
    return byId('message').value.trim().length < 10 ? 'Message must be at least 10 characters.' : '';
}

let CHECKS = { name: validateName, email: validateEmail, subject: validateSubject, message: validateMessage };

function checkField(name) {
    let msg = CHECKS[name]();
    byId(name + '-err').textContent = msg;
    byId(name).classList.toggle('is-invalid', msg !== '');
    byId(name).classList.toggle('is-valid', msg === '');
    return msg === '';
}

for (let name in CHECKS) {
    byId(name).addEventListener('input', function () { checkField(name); });
}

byId('contact-form').addEventListener('submit', function (e) {
    e.preventDefault();
    let ok = true;
    for (let name in CHECKS) {
        if (!checkField(name)) ok = false;
    }
    if (!ok) return;

    // Пока письмо никуда не отправляется; на шаге с Django здесь будет fetch POST.
    byId('form-alert').innerHTML =
        '<div class="alert alert-success alert-dismissible" role="alert">Thank you, we will contact you' +
        '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>';
    this.reset();
    for (let name in CHECKS) byId(name).classList.remove('is-valid', 'is-invalid');
});
