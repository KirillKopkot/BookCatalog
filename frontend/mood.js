// Две темы главной страницы: «Day» и «Night reading».
// Цвета, шрифты и размеры заданы в style.css (body.theme-night);
// здесь только класс на body, картинка и тексты hero.
const THEME_KEY = 'booknest-theme';

const THEMES = {
    day: {
        title: 'I love Books',
        text: 'booksbooksbooks',
        image: 'img/RIPAMONTI · Home · Shopify.jpg',
        alt: 'RIPAMONTI',
        button: 'Night mode' // кнопка называет тему, на которую переключит
    },
    night: {
        title: 'One more chapter',
        text: 'The lamp is on, the day is over. Time to read a good book.',
        image: 'img/books.jpg',
        alt: 'Bookshelves full of books',
        button: 'Day mode'
    }
};

const themeButton = document.getElementById('theme-btn');

function applyTheme(name) {
    const theme = THEMES[name];
    document.body.classList.toggle('theme-night', name === 'night');
    document.getElementById('hero-title').textContent = theme.title;
    document.getElementById('hero-text').textContent = theme.text;
    const image = document.getElementById('hero-img');
    image.src = theme.image;
    image.alt = theme.alt;
    themeButton.textContent = theme.button;
}

themeButton.addEventListener('click', () => {
    const next = document.body.classList.contains('theme-night') ? 'day' : 'night';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
});

// Восстанавливаем выбор при загрузке; по умолчанию — светлая тема.
applyTheme(localStorage.getItem(THEME_KEY) === 'night' ? 'night' : 'day');
