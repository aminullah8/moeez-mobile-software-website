document.querySelectorAll('.accordion-container .accordion').forEach(accordion =>{
    accordion.onclick = () =>{
        accordion.classList.toggle('active');
    }
});

// Menu
const drawer = document.querySelector('.drawer');
document.querySelector('#menu-btn').addEventListener('click', e => {
    e.stopPropagation();
    drawer.classList.toggle('open');
});
document.addEventListener('click', () => drawer.classList.remove('open'));
drawer.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    drawer.querySelectorAll('a').forEach(a => a.classList.remove('active'));
    link.classList.add('active');
}));

// Remember every product before the sliders make copies
const products = [];
document.querySelectorAll('.carrusell-product').forEach(el => {
    el.querySelectorAll('.box').forEach((card, index) => (card.dataset.i = index) + products.push({
        group: el.id,
        index,
        name: card.querySelector('h3').textContent.trim(),
        price: card.querySelector('.price')?.firstChild.textContent.trim() || '',
        img: card.querySelector('img').getAttribute('src'),
    }));
});

// Every service, price tier and model is searchable too
const extras = [];
document.querySelectorAll('.service-card').forEach(card => {
    const name = card.querySelector('h3').textContent.trim();
    const img = card.querySelector('img').getAttribute('src');
    extras.push({ name, img, el: card });
    card.querySelectorAll('button[data-msg]').forEach(btn => {
        extras.push({ name: btn.querySelector('span')?.textContent.trim() || btn.textContent.trim(), img, el: btn });
    });
});
document.querySelectorAll('.tier-list button').forEach(btn => {
    const spans = btn.querySelectorAll('span');
    if (spans.length === 2 && !btn.querySelector('.eq')) {
        const eq = document.createElement('span');
        eq.className = 'eq';
        eq.textContent = '=';
        btn.insertBefore(eq, spans[1]);
    }
});

// Sliders: two items on a phone
const sliders = {};
document.querySelectorAll('.slider').forEach(el => {
    try {
        sliders[el.id || 'preview'] = new Swiper(el, {
            loop: el.querySelectorAll('.swiper-slide').length > 4,
            watchOverflow: true,
            slidesPerView: 2,
            spaceBetween: 10,
            navigation: {
                nextEl: el.querySelector('.swiper-button-next'),
                prevEl: el.querySelector('.swiper-button-prev'),
            },
            breakpoints: { 768: { slidesPerView: 3 }, 1100: { slidesPerView: 4 } },
        });
    } catch (err) {
        // If the slider library didn't load (e.g. no internet), don't let it break
        // everything else on the page -- search, the forms, the theme toggle, etc.
        console.error('Slider failed to start for', el.id, err);
    }
});

function goTo(group, index) {
    const swiper = sliders[group];
    const el = document.getElementById(group);
    if (swiper && index !== undefined) {
        swiper.params.loop ? swiper.slideToLoop(index) : swiper.slideTo(index);
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const target = swiper && index !== undefined ? el.querySelector(`.box[data-i="${index}"]:not(.swiper-slide-duplicate)`) || el : el;
    target.classList.add('found');
    setTimeout(() => target.classList.remove('found'), 2500);
}
function goToElement(el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('found');
    setTimeout(() => el.classList.remove('found'), 2500);
}

// Preview and categories go to the matching products
document.querySelectorAll('[data-target]').forEach(card => card.addEventListener('click', e => {
    e.preventDefault();
    const group = card.dataset.target;
    if (group) return goTo(group, card.dataset.index === undefined ? undefined : Number(card.dataset.index));
    const name = card.querySelector('h3').textContent.trim();
    window.open('https://wa.me/923269132937?text=' + encodeURIComponent('Do you have ' + name + '?'), '_blank');
}));

// A product opens its big picture. Touch screens: first tap shows the other side, second tap opens it.
document.addEventListener('click', e => {
    const card = e.target.closest('.carrusell-product .box');
    document.querySelectorAll('.carrusell-product .box.swapped').forEach(c => { if (c !== card) c.classList.remove('swapped'); });
    if (!card) return;
    e.preventDefault();
    if (matchMedia('(hover: none)').matches && !card.classList.contains('swapped')) {
        card.classList.add('swapped');
        return;
    }
    card.classList.remove('swapped');
    openProductModal(card);
});

function openProductModal(card) {
    const name = card.querySelector('h3').textContent.trim();
    const main = card.querySelector('.main-img') || card.querySelector('img');
    const other = card.querySelector('.hover-img');
    imgModalPic.src = main.src;
    imgModalPic.alt = name;
    imgModalName.textContent = name;
    imgModalWa.href = 'https://wa.me/923269132937?text=' + encodeURIComponent('I am interested in ' + name);
    imgModal.classList.add('open', 'product');
    imgModal.setAttribute('aria-hidden', 'false');
    // Tap the big picture to see the other side
    let flipped = false;
    imgModalPic.onclick = () => {
        flipped = !flipped;
        if (other) imgModalPic.src = flipped ? other.src : main.src;
        else imgModalPic.classList.toggle('turned', flipped);
    };
}

// Search goes to the product on the page
const form = document.querySelector('.search-form');
const box = document.querySelector('#search-box');
const results = document.createElement('div');
results.className = 'search-results';
form.appendChild(results);
function find() {
    const q = box.value.replace(/\s/g, '').toLowerCase();
    results.innerHTML = '';
    if (!q) return [];
    const found = [
        ...products.filter(p => p.name.replace(/\s/g, '').toLowerCase().includes(q)),
        ...extras.filter(p => p.name.replace(/\s/g, '').toLowerCase().includes(q)),
    ];
    found.forEach(p => {
        const button = document.createElement('button');
        button.type = 'button';
        const img = document.createElement('img');
        img.src = p.img;
        img.alt = '';
        button.append(img, p.name + (p.price ? ' ' + p.price : ''));
        button.addEventListener('click', () => open_(p));
        results.appendChild(button);
    });
    if (!found.length) results.textContent = 'No products found';
    return found;
}
function open_(p) {
    results.innerHTML = '';
    box.blur();
    p.el ? goToElement(p.el) : goTo(p.group, p.index);
}
box.addEventListener('input', find);
form.addEventListener('submit', e => {
    e.preventDefault();
    const found = find();
    if (found.length) open_(found[0]);
});

// Contact form: open WhatsApp and submit a copy to Google Sheets via Apps Script.
// Paste the deployed Apps Script Web App URL (ending in /exec) below.
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwX3-GmqZUgCT6iohGwAFt-984rdzD5_4N9KNMSHpwx8PD1dvYv7bdLsZL93IipCJETSQ/exec';

document.querySelectorAll('.contact form, .newsletter form').forEach(form => {
    form.addEventListener('submit', e => {
        e.preventDefault();
        const fields = [...form.querySelectorAll('input:not([type=submit]), select, textarea')];
        const lines = fields.filter(field => field.value.trim()).map(field =>
            (field.tagName === 'SELECT' ? 'Purpose' : (field.name || field.placeholder || 'Message')) + ': ' + field.value.trim());
        if (!lines.length) return;

        // Open WhatsApp directly in the submit gesture so popup blockers are less likely to interfere.
        window.open('https://wa.me/923269132937?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');

        if (form.id === 'contact-form') {
            const payload = {
                action: 'save',
                name: form.querySelector('[name="name"]')?.value.trim() || '',
                purpose: form.querySelector('[name="purpose"]')?.value || '',
                message: form.querySelector('[name="message"]')?.value.trim() || '',
            };
            const note = form.querySelector('.form-note');

            if (!GOOGLE_APPS_SCRIPT_URL.startsWith('https://script.google.com/')) {
                if (note) note.textContent = 'WhatsApp opened. Add your deployed Google Apps Script URL in js/script.js to enable Google Sheets saving.';
                return;
            }

            // Apps Script web apps redirect responses and do not provide normal browser CORS
            // access. A simple text/plain no-cors POST avoids a preflight; the write is fire-and-forget.
            fetch(GOOGLE_APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload),
            }).then(() => {
                if (note) note.textContent = 'WhatsApp opened and your message was sent to Google Sheets. The browser cannot verify the final save status.';
                form.reset();
            }).catch(() => {
                if (note) note.textContent = 'WhatsApp opened, but the Google Sheets submission could not be sent. Please try again.';
            });
        }
    });
});

// Two stacked copies of the same video cross-fade into each other, so the loop
// never drops to a blank/black frame the way a single looping video can.
const videoA = document.querySelector('.bg-video-a');
const videoB = document.querySelector('.bg-video-b');
videoA.play().catch(() => {});
document.querySelector('.video-hero').addEventListener('click', () => { videoA.play(); videoB.play(); });

let active = videoA, standby = videoB, swapping = false;
function watch(v) {
    v.addEventListener('timeupdate', () => {
        if (v !== active || !v.duration) return;
        const remaining = v.duration - v.currentTime;
        if (remaining < 0.6 && standby.paused) {
            standby.currentTime = 0;
            standby.play().catch(() => {});
        }
        if (remaining < 0.2 && !swapping) {
            swapping = true;
            standby.style.opacity = 1;
            active.style.opacity = 0;
            [active, standby] = [standby, active];
            setTimeout(() => { swapping = false; }, 250);
        }
    });
}
watch(videoA);
watch(videoB);

// Store name types, erases and starts again
const typed = document.querySelector('#typed');
const STORE = 'Moeez Mobile Software';
let length = STORE.length, step = -1;
function type() {
    length += step;
    typed.textContent = STORE.slice(0, length);
    let wait = step > 0 ? 140 : 80;
    if (length === STORE.length) { step = -1; wait = 1400; }
    if (length === 0) { step = 1; wait = 350; }
    setTimeout(type, wait);
}
setTimeout(type, 2000);

// Service price tiers and models open WhatsApp
document.querySelectorAll('.service-card button[data-msg]').forEach(btn => {
    btn.addEventListener('click', () => {
        // A WiFi model: show its big picture first, with a WhatsApp button inside it,
        // rather than going straight to WhatsApp.
        if (btn.classList.contains('model-chip') || btn.closest('.tier-list')) {
            openImageModal(btn);
            return;
        }
        window.open('https://wa.me/923269132937?text=' + encodeURIComponent(btn.dataset.msg), '_blank');
    });
});

// Big-picture preview for a WiFi model, with a WhatsApp button inside it.
// The page behind it stays exactly as it was -- this just layers on top.
const imgModal = document.querySelector('#img-modal');
const imgModalPic = imgModal.querySelector('img');
const imgModalName = imgModal.querySelector('h3');
const imgModalWa = imgModal.querySelector('.img-modal-whatsapp');

function openImageModal(btn) {
    // WiFi model chips contain their own image; UC/Diamond tiers use the
    // main image from their parent service card, matching the WiFi preview.
    const card = btn.closest('.service-card');
    const pic = btn.querySelector('img') || card?.querySelector(':scope > img');
    if (!pic) return;
    imgModal.classList.remove('product');
    imgModalPic.onclick = null;
    imgModalPic.classList.remove('turned');
    imgModalPic.src = pic.src;
    imgModalPic.alt = pic.alt;
    imgModalName.textContent = card?.querySelector('h3')?.textContent.trim() || pic.alt;
    imgModalWa.href = 'https://wa.me/923269132937?text=' + encodeURIComponent(btn.dataset.msg);
    imgModal.classList.add('open');
    imgModal.setAttribute('aria-hidden', 'false');
}
function closeImageModal() {
    imgModalPic.classList.remove('turned');
    imgModal.classList.remove('open');
    imgModal.setAttribute('aria-hidden', 'true');
}
imgModal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeImageModal));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeImageModal(); });

// A little star trails the cursor as it moves (desktop only)
if (matchMedia('(pointer: fine)').matches) {
    let last = 0;
    document.addEventListener('mousemove', e => {
        const now = Date.now();
        if (now - last < 60) return;
        last = now;
        const star = document.createElement('span');
        star.className = 'cursor-star';
        star.textContent = '\u2726';
        star.style.left = e.clientX + 'px';
        star.style.top = e.clientY + 'px';
        document.body.appendChild(star);
        star.addEventListener('animationend', () => star.remove());
    });
}

// Day / night mode
const themeToggle = document.querySelector('#theme-toggle');
function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    themeToggle.querySelector('i').className = dark ? 'fas fa-sun' : 'fas fa-moon';
    // The menu label describes the mode the user can switch TO.
    themeToggle.querySelector('span').textContent = dark ? 'Switch to Day Mode' : 'Switch to Night Mode';
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'Switch to day mode' : 'Switch to night mode');
    try { localStorage.setItem('moeez-theme', dark ? 'dark' : 'light'); } catch (e) {}
}
let savedTheme = null;
try { savedTheme = localStorage.getItem('moeez-theme'); } catch (e) {}
setTheme(savedTheme === 'dark');
themeToggle.addEventListener('click', e => {
    e.stopPropagation();
    setTheme(!document.body.classList.contains('dark-mode'));
});



// About Us interaction: slide-up on entry, then expand on tap/click (mobile)
// or hover (desktop). The About image is intentionally excluded.
(() => {
    const aboutContent = document.querySelector('#about .about .content');
    if (!aboutContent) return;

    const reveal = () => aboutContent.classList.add('is-revealed');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    reveal();
                    observer.disconnect();
                }
            });
        }, { threshold: 0.12 });
        observer.observe(aboutContent);
    } else reveal();

    aboutContent.setAttribute('role', 'button');
    aboutContent.setAttribute('tabindex', '0');
    aboutContent.setAttribute('aria-expanded', 'false');
    const toggle = () => {
        const expanded = aboutContent.classList.toggle('is-expanded');
        aboutContent.setAttribute('aria-expanded', String(expanded));
    };
    aboutContent.addEventListener('click', event => {
        if (event.target.closest('a, button')) return;
        if (window.matchMedia('(hover: none), (pointer: coarse)').matches) toggle();
    });
    aboutContent.addEventListener('keydown', event => {
        if ((event.key === 'Enter' || event.key === ' ') && event.target === aboutContent) {
            event.preventDefault();
            toggle();
        }
    });
})();

// Touch/click feedback for service cards; desktop hover is handled in CSS.
document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('click', event => {
        if (event.target.closest('button, a')) return;
        if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
            card.classList.toggle('is-active');
        }
    });
});





