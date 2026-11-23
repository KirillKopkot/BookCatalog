let LOVE = {
    bg: 'bg-bk-blue',
    hero: '<h1 class="display-1 fw-bold mb-3">I love Books</h1>' +
          '<p class="fs-5 text-secondary mb-0">booksbooksbooks</p>',
    image: '<img class="img-fluid d-block mx-auto rounded-5 w-100 object-fit-cover" style="max-height: 440px"' +
           ' src="img/RIPAMONTI · Home · Shopify.jpg" alt="RIPAMONTI">'
};

let HATE = {
    bg: 'bg-white',
    hero: '<h1 class="display-1 fw-bold mb-3">I hate Books</h1>' +
          '<p class="fs-5 text-secondary mb-0">hatehatehate</p>',
    image: '<img class="img-fluid d-block mx-auto rounded-5 w-100 object-fit-cover" style="max-height: 440px"' +
           ' src="img/Nostalgic Computer Error Aesthetic.jpg" alt="Nostalgic Computer Error">'
};

let hateMode = false;

function updatePage(data) {
    let hero = document.getElementById('hero');
    let image = document.getElementById('hero-image');
    document.body.classList.toggle('rubik-broken-fax-regular', data === HATE);
    hero.className = data.bg + ' text-center py-5 px-3';
    hero.innerHTML = data.hero;
    image.className = data.bg + ' pb-4 px-3';
    image.innerHTML = data.image;
    document.getElementById('bestsellers').className = data.bg + ' py-4 px-3 px-md-5';
}

function changeMood() {
    hateMode = !hateMode;
    updatePage(hateMode ? HATE : LOVE);
    document.getElementById('mood-btn').textContent = hateMode ? 'Back to love' : 'Change mood';
}
