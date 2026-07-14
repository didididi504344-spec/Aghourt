/* ============================================================
   TINIGUI — MAIN JAVASCRIPT
   ============================================================ */
'use strict';

/* ── Initialise i18n after DOM ready ─────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  i18n.init();
  initTheme();
  initNav();
  initDate();
  initBackToTop();
  initCookieBanner();
  initBookmarks();
  initStickyHeader();
  duplicateTicker();
});

/* ── Theme Toggle ─────────────────────────────────────────── */
function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  let theme = 'light';
  try { theme = localStorage.getItem('tng_theme') || 'light'; } catch (e) { /* */ }
  applyTheme(theme);

  toggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('tng_theme', next); } catch (e) { /* */ }
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

/* ── Language Switcher ────────────────────────────────────── */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-lang]');
  if (btn && (btn.classList.contains('lang-btn') || btn.classList.contains('footer-lang-btn'))) {
    i18n.setLang(btn.dataset.lang);
  }
});

/* ── Mobile Navigation ────────────────────────────────────── */
function initNav() {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-menu');

  hamburger?.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
  });

  /* Close on outside click */
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-inner')) {
      navMenu?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    }
  });

  /* Keyboard trap for accessibility */
  navMenu?.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      navMenu.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
      hamburger?.focus();
    }
  });
}

/* ── Current Date Display ─────────────────────────────────── */
function initDate() {
  const el = document.getElementById('current-date');
  if (!el) return;
  const now = new Date();
  const lang = document.documentElement.lang || 'en';
  el.textContent = now.toLocaleDateString(
    lang === 'ar' ? 'ar-SA' : lang === 'fr' ? 'fr-FR' : 'en-GB',
    { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  );
}

/* ── Back to Top ──────────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  const toggle = () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  };

  window.addEventListener('scroll', toggle, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── Sticky Header shrink ─────────────────────────────────── */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('header-shrink', window.scrollY > 80);
  }, { passive: true });
}

/* ── Cookie Banner ────────────────────────────────────────── */
function initCookieBanner() {
  let accepted = false;
  try { accepted = !!localStorage.getItem('tng_cookie'); } catch (e) { /* */ }
  if (accepted) return;

  const banner  = document.getElementById('cookie-banner');
  const btnOk   = document.getElementById('cookie-accept');
  const btnNo   = document.getElementById('cookie-decline');

  if (banner) banner.style.display = 'flex';

  const dismiss = () => {
    if (banner) banner.style.display = 'none';
    try { localStorage.setItem('tng_cookie', '1'); } catch (e) { /* */ }
  };

  btnOk?.addEventListener('click', dismiss);
  btnNo?.addEventListener('click', dismiss);
}

/* ── Newsletter ───────────────────────────────────────────── */
function handleNewsletter(e) {
  e.preventDefault();
  const input = document.getElementById('newsletter-email');
  const msg   = document.getElementById('newsletter-msg');
  const email = (input?.value || '').trim();

  /* Basic email validation (no eval, no regex injection risk) */
  const valid = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email);

  if (!valid) {
    msg.style.color = '#ffcccc';
    msg.textContent = i18n.t('newsletter_error');
    input?.focus();
    return false;
  }

  msg.style.color = '#ccffcc';
  msg.textContent = i18n.t('newsletter_success');
  if (input) input.value = '';
  return false;
}

/* ── Search ───────────────────────────────────────────────── */
function handleSearch(e) {
  e.preventDefault();
  const q = document.getElementById('search-input')?.value.trim();
  if (!q) return false;
  /* Escape user input before inserting into URL / DOM */
  const safeQ = encodeURIComponent(q);
  console.info('[Tinigui] Search query:', safeQ);
  /* Future: redirect to search results page */
  return false;
}

/* ── Bookmarks ────────────────────────────────────────────── */
function initBookmarks() {
  let bookmarks = [];
  try { bookmarks = JSON.parse(localStorage.getItem('tng_bookmarks') || '[]'); } catch (e) { /* */ }

  document.querySelectorAll('.bookmark-btn').forEach((btn, idx) => {
    if (bookmarks.includes(idx)) btn.classList.add('bookmarked');

    btn.addEventListener('click', () => {
      const isBookmarked = btn.classList.toggle('bookmarked');
      if (isBookmarked) {
        bookmarks.push(idx);
      } else {
        bookmarks = bookmarks.filter(i => i !== idx);
      }
      try { localStorage.setItem('tng_bookmarks', JSON.stringify(bookmarks)); } catch (e) { /* */ }
    });
  });
}

/* ── Load More (stub) ─────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('load-more')?.addEventListener('click', function () {
    this.textContent = '…';
    this.disabled = true;
    setTimeout(() => {
      this.textContent = i18n.t('load_more');
      this.disabled = false;
    }, 1200);
  });
});

/* ── Duplicate ticker for seamless loop ───────────────────── */
function duplicateTicker() {
  const track = document.getElementById('ticker-track');
  if (!track) return;
  const clone = track.innerHTML;
  track.innerHTML += clone; /* duplicate so loop is seamless */
}

/* ── Play button (video cards) ────────────────────────────── */
document.addEventListener('click', e => {
  if (e.target.closest('.play-btn')) {
    const btn = e.target.closest('.play-btn');
    btn.setAttribute('aria-label', 'Playing…');
    /* Future: integrate real video modal */
  }
});

/* ── Re-render date when language switches ────────────────── */
document.addEventListener('langchange', initDate);

/* ── Expose newsletter/search to inline HTML handlers ─────── */
window.handleNewsletter = handleNewsletter;
window.handleSearch     = handleSearch;
