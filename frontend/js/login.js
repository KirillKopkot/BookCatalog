// Страница входа: отправляет username и password на /api/login/.
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    loginError.hidden = true;

    const username = loginForm.elements.username.value.trim();
    const password = loginForm.elements.password.value;
    if (username === '' || password === '') {
        loginError.textContent = 'Enter your username and password.';
        loginError.hidden = false;
        return;
    }

    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
        await pageReady; // csrf-cookie уже поставлена
        await apiSend('/api/login/', 'POST', { username, password });
        window.location.href = 'profile.html';
    } catch (error) {
        loginError.textContent = error.message;
        loginError.hidden = false;
        button.disabled = false;
    }
});
