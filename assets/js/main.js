/* ═══════════════════════════════════════
   Anniya Portfolio – Main JS
   Art is a Magic Spell
═══════════════════════════════════════ */

// ── Custom cursor ─────────────────────────────────────────────────────────────
const cur  = document.getElementById('cur');
const cur2 = document.getElementById('cur2');
if (cur && cur2) {
  document.addEventListener('mousemove', e => {
    cur.style.left  = e.clientX + 'px';
    cur.style.top   = e.clientY + 'px';
    setTimeout(() => {
      cur2.style.left = e.clientX + 'px';
      cur2.style.top  = e.clientY + 'px';
    }, 80);
  });
}

// ── Language switcher ─────────────────────────────────────────────────────────
function setLang(lang) {
  document.body.className = 'lang-' + lang;
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-ph-en]').forEach(el => { el.placeholder = el.getAttribute('data-ph-' + lang); });
  showCatDesc();
  document.querySelectorAll('.lb').forEach(b => b.classList.remove('on'));
  const btn = document.querySelector(`.lb[onclick="setLang('${lang}')"]`);
  if (btn) btn.classList.add('on');
  localStorage.setItem('lang', lang);
}

// ── Scroll reveal ─────────────────────────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('vis');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ── Gallery filter ────────────────────────────────────────────────────────────
const catDescriptions = {
  'mental-health': ['Persönliche Auseinandersetzung mit Mental Health — zwischen Verarbeitung, Akzeptanz und der leisen Hoffnung.', 'A personal look at mental health — between processing, acceptance and quiet hope.'],
  'women':         ['Was bedeutet es, eine Frau zu sein? Diese Serie erkundet Weiblichkeit in all ihren Facetten — lieblich, stark, sinnlich, magisch.', 'What does it mean to be a woman? This series explores femininity in all its facets — lovely, strong, sensual, magical.'],
  'fanart':        ['Eine Hommage an die Welten, Charaktere und Geschichten, die mich als Künstlerin geformt haben.', 'A tribute to the worlds, characters and stories that shaped me as an artist.'],
  'sketches':      ['Rohe Ideen, festgehalten bevor sie verschwinden. Für mich genauso vollständig wie jedes andere Werk.', 'Raw ideas, captured before they disappear. To me, as complete as any other work.']
};

function showCatDesc() {
  const desc = catDescriptions[document.querySelector('.fBtn.active')?.dataset.filter];
  const el   = document.getElementById('cat-desc-text');
  if (el) el.textContent = desc ? desc[document.body.classList.contains('lang-en') ? 1 : 0] : '';
}

// Restore saved language
const savedLang = localStorage.getItem('lang');
if (savedLang) setLang(savedLang);

document.querySelectorAll('.fBtn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.fBtn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter  = btn.dataset.filter;
    const items   = document.querySelectorAll('.m-item');

    items.forEach(item => {
      // Comics only show in their own category
      const show = filter === 'all' ? item.dataset.cat !== 'comics' : item.dataset.cat === filter;
      item.classList.toggle('hide', !show);
    });

    showCatDesc();
  });
});

// ── Lightbox ──────────────────────────────────────────────────────────────────
const lb      = document.getElementById('lb');
const lbImg   = document.getElementById('lb-img');
const lbTitle = document.getElementById('lb-title');
const lbSeries= document.getElementById('lb-series');
const lbClose = document.getElementById('lb-close');
const lbPrev  = document.getElementById('lb-prev');
const lbNext  = document.getElementById('lb-next');

// Every artwork has its own link, e.g. anniya.de/#art-brelax
function artLink(item) {
  return '#art-' + item.dataset.titleEn.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function setArtLink(item) {
  history.replaceState(null, '', item ? artLink(item) : location.pathname + location.search);
}

let currentItems = [];
let currentIndex = 0;

function openLightbox(index) {
  currentItems = Array.from(document.querySelectorAll('.m-item:not(.hide)'));
  currentIndex = index;
  showLightboxItem();
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

// Sensitive artworks stay blurred until the visitor clicks them (again after a reload)
function isBlurred(item) {
  return 'sensitive' in item.dataset && !item.classList.contains('revealed');
}

function showLightboxItem() {
  const item = currentItems[currentIndex];
  if (!item) return;
  const img    = item.querySelector('img');
  const lang   = document.body.classList.contains('lang-en') ? 'en' : 'de';
  const title  = item.dataset[`titleDe`] || item.dataset['titleEn'] || '';
  const series = item.dataset[`seriesDe`] || item.dataset['seriesEn'] || '';
  lb.classList.toggle('blurred', isBlurred(item));
  lbImg.src        = img.dataset.full || img.src; // gallery shows small previews
  lbImg.alt        = img.alt;
  lbTitle.textContent  = lang === 'en' ? (item.dataset['titleEn'] || title) : title;
  lbSeries.textContent = lang === 'en' ? (item.dataset['seriesEn'] || series) : series;
  setArtLink(item);
}

function closeLightbox() {
  setArtLink();
  lb.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.m-item').forEach((item, idx) => {
  item.addEventListener('click', () => {
    if (isBlurred(item)) { item.classList.add('revealed'); return; }
    if (item.dataset.pages) { openComic(item); return; }
    const visibleItems = Array.from(document.querySelectorAll('.m-item:not(.hide)'));
    const visibleIndex = visibleItems.indexOf(item);
    openLightbox(visibleIndex);
  });
});

if (lbClose) lbClose.addEventListener('click', closeLightbox);
const lbWarn = document.getElementById('lb-warn');
if (lbWarn) lbWarn.addEventListener('click', () => { currentItems[currentIndex].classList.add('revealed'); showLightboxItem(); });
if (lbPrev)  lbPrev.addEventListener('click', () => { currentIndex = (currentIndex - 1 + currentItems.length) % currentItems.length; showLightboxItem(); });
if (lbNext)  lbNext.addEventListener('click', () => { currentIndex = (currentIndex + 1) % currentItems.length; showLightboxItem(); });

document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  { currentIndex = (currentIndex - 1 + currentItems.length) % currentItems.length; showLightboxItem(); }
  if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % currentItems.length; showLightboxItem(); }
});

lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });

// ── Comic reader ──────────────────────────────────────────────────────────────
const cr = document.createElement('div');
cr.id = 'cr';
cr.setAttribute('role', 'dialog');
cr.setAttribute('aria-modal', 'true');
cr.setAttribute('aria-labelledby', 'cr-title');
cr.innerHTML = '<div id="cr-bar"><span id="cr-title"></span><span id="cr-count" aria-live="polite"></span><button id="cr-close" aria-label="Schließen / Close">✕</button></div><div id="cr-pages"></div>';
document.body.appendChild(cr);
const crPages = cr.querySelector('#cr-pages');
let crPage = 0;

function showComicCount() {
  cr.querySelector('#cr-count').textContent = `${crPage + 1} / ${crPages.children.length}`;
}

function openComic(item) {
  const en    = document.body.classList.contains('lang-en');
  const title = en ? item.dataset.titleEn : item.dataset.titleDe;
  cr.querySelector('#cr-title').textContent = title;
  crPages.replaceChildren(...item.dataset.pages.split('|').map((src, i) => {
    const img = document.createElement('img');
    img.loading = i < 2 ? 'eager' : 'lazy';
    img.alt = `${title} – ${i + 1}`;
    img.src = src;
    return img;
  }));
  setArtLink(item);
  cr.classList.add('open');
  document.body.style.overflow = 'hidden';
  crPages.scrollLeft = 0;
  crPage = 0;
  showComicCount();
  cr.querySelector('#cr-close').focus();
}

function closeComic() {
  setArtLink();
  cr.classList.remove('open');
  document.body.style.overflow = '';
}

function turnPage(step) {
  crPage = Math.max(0, Math.min(crPages.children.length - 1, crPage + step));
  crPages.scrollTo({ left: crPage * crPages.clientWidth, behavior: 'smooth' });
  showComicCount();
}

// Follow swipes (once scrolling has settled)
let crTimer;
crPages.addEventListener('scroll', () => {
  clearTimeout(crTimer);
  crTimer = setTimeout(() => { crPage = Math.round(crPages.scrollLeft / (crPages.clientWidth || 1)); showComicCount(); }, 80);
});
// Keep the same page when the phone is rotated
window.addEventListener('resize', () => { if (cr.classList.contains('open')) { clearTimeout(crTimer); crPages.scrollLeft = crPage * crPages.clientWidth; } });
// Click right half = next page, left half = previous page
crPages.addEventListener('click', e => turnPage(e.clientX > window.innerWidth / 2 ? 1 : -1));
cr.querySelector('#cr-close').addEventListener('click', closeComic);
document.addEventListener('keydown', e => {
  if (!cr.classList.contains('open')) return;
  if (e.key === 'Escape') closeComic();
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turnPage(e.key === 'ArrowRight' ? 1 : -1); }
});

// Open the artwork from a shared link
function openFromLink() {
  if (!location.hash.startsWith('#art-')) return;
  const item = Array.from(document.querySelectorAll('.m-item')).find(i => artLink(i) === location.hash);
  if (!item) return;
  if (item.dataset.pages && !isBlurred(item)) openComic(item);
  else if (item.dataset.pages) document.querySelector('.fBtn[data-filter="comics"]')?.click();
  else {
    if (item.classList.contains('hide')) document.querySelector('.fBtn[data-filter="all"]').click();
    openLightbox(Array.from(document.querySelectorAll('.m-item:not(.hide)')).indexOf(item));
  }
}
openFromLink();
window.addEventListener('hashchange', openFromLink);

// ── No long-press / right-click / drag saving of images ─
['contextmenu', 'dragstart'].forEach(type => document.addEventListener(type, e => {
  if (e.target.closest('.m-item, #lb, #cr, .about-flip-card')) e.preventDefault();
}));

// ── Contact form ──────────────────────────────────────────────────────────────
function handleFormSubmit(e) {
  e.preventDefault();
  const en      = document.body.classList.contains('lang-en');
  const form    = document.getElementById('cForm');
  const success = document.getElementById('cSuccess');
  const data    = new FormData(form);

  fetch(form.action, {
    method: 'POST',
    body: data,
    headers: { 'Accept': 'application/json' }
  }).then(r => {
    if (r.ok) {
      form.style.display    = 'none';
      success.style.display = 'block';
    } else {
      alert(en ? 'Something went wrong. Please try again.' : 'Etwas ist schiefgelaufen. Bitte versuche es erneut.');
    }
  }).catch(() => {
    alert(en ? 'Network error. Please try again.' : 'Netzwerkfehler. Bitte versuche es erneut.');
  });
}

// ── Nav shrink on scroll ──────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  if (window.innerWidth <= 600) return;
  const nav = document.querySelector('nav');
  if (nav) nav.style.padding = window.scrollY > 50 ? '14px 56px' : '22px 56px';
});


// ── Hamburger menu (mobile) ───────────────────────────────────────────────────
// Hamburger menu
if (window.innerWidth <= 600) {
  const nav      = document.querySelector('nav');
  const navLinks = document.querySelector('.nav-links');
  if (nav && navLinks) {
    // Create hamburger button
    const hamburger = document.createElement('div');
    hamburger.className = 'nav-hamburger';
    hamburger.innerHTML = '<span></span><span></span><span></span>';
    nav.appendChild(hamburger);

    // Inject language switcher inside nav menu
    const langMobile = document.createElement('div');
    langMobile.className = 'nav-lang-mobile';
    const curLang = document.body.classList.contains('lang-en') ? 'en' : 'de';
    langMobile.innerHTML = `
      <button class="${curLang==='de'?'on':''}" onclick="setLang('de');updateMobileLang()">DE</button>
      <button class="${curLang==='en'?'on':''}" onclick="setLang('en');updateMobileLang()">EN</button>
    `;
    navLinks.appendChild(langMobile);

    // Toggle menu
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }
}

// Update mobile lang buttons active state
function updateMobileLang() {
  const btns = document.querySelectorAll('.nav-lang-mobile button');
  const curLang = document.body.classList.contains('lang-en') ? 'en' : 'de';
  btns.forEach(b => {
    b.classList.toggle('on', b.textContent.trim().toLowerCase() === curLang);
  });
}