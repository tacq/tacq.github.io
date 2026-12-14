/* TACQ Games — Filter tabs & Screenshot Lightbox (CSP-safe external script) */
(function () {
  'use strict';

  /* ---------- Filter Tabs ---------- */
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const filterMeta = document.getElementById('filter-meta');
  const sections = {
    released: document.getElementById('out-now'),
    trailers: document.getElementById('trailers'),
    upcoming: document.getElementById('in-development')
  };

  function applyFilter(mode) {
    filterTabs.forEach(function (btn) {
      const active = btn.dataset.filter === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (mode === 'all') {
      sections.released.classList.remove('is-hidden');
      sections.trailers.classList.remove('is-hidden');
      sections.upcoming.classList.remove('is-hidden');
      if (filterMeta) filterMeta.textContent = 'Showing 10 games (4 out now · 6 in development)';
    } else if (mode === 'released') {
      sections.released.classList.remove('is-hidden');
      sections.trailers.classList.remove('is-hidden');
      sections.upcoming.classList.add('is-hidden');
      if (filterMeta) filterMeta.textContent = 'Showing 4 released games on iOS & Android';
    } else if (mode === 'upcoming') {
      sections.released.classList.add('is-hidden');
      sections.trailers.classList.add('is-hidden');
      sections.upcoming.classList.remove('is-hidden');
      if (filterMeta) filterMeta.textContent = 'Showing 6 upcoming games in development';
    }
  }

  filterTabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.dataset.filter || 'all');
    });
  });

  /* ---------- Screenshot Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbGame = document.getElementById('lb-game');
  const lbCaption = document.getElementById('lb-caption');
  const lbCount = document.getElementById('lb-count');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let gallery = [];
  let currentIndex = 0;
  let lastTrigger = null;

  function renderLightbox() {
    if (!gallery.length) return;
    const item = gallery[currentIndex];
    lbImg.src = item.src;
    lbImg.alt = item.caption || item.game;
    lbGame.textContent = item.game;
    lbCaption.textContent = item.caption;
    lbCount.textContent = (currentIndex + 1) + ' / ' + gallery.length;
  }

  function openLightbox(groupName, index, trigger) {
    const triggers = Array.from(document.querySelectorAll('[data-gallery="' + groupName + '"]'));
    gallery = triggers.map(function (el) {
      const img = el.querySelector('img');
      return {
        src: el.dataset.full || (img ? img.getAttribute('src') : ''),
        game: el.dataset.game || '',
        caption: el.dataset.caption || (img ? img.getAttribute('alt') : '')
      };
    });
    currentIndex = Math.max(0, Math.min(index, gallery.length - 1));
    lastTrigger = trigger || null;
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  function stepLightbox(delta) {
    if (!gallery.length) return;
    currentIndex = (currentIndex + delta + gallery.length) % gallery.length;
    renderLightbox();
  }

  document.querySelectorAll('[data-gallery]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const group = btn.dataset.gallery;
      const peers = Array.from(document.querySelectorAll('[data-gallery="' + group + '"]'));
      openLightbox(group, peers.indexOf(btn), btn);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', function () { stepLightbox(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { stepLightbox(1); });

  if (lightbox) {
    lightbox.addEventListener('click', function (ev) {
      if (ev.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (ev) {
    if (!lightbox || lightbox.hidden) return;
    if (ev.key === 'Escape') closeLightbox();
    else if (ev.key === 'ArrowLeft') stepLightbox(-1);
    else if (ev.key === 'ArrowRight') stepLightbox(1);
  });

  /* ---------- Footer Year ---------- */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
