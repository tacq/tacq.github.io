/* TACQ Games hub — spotlight carousel, search & filters, hover video previews, YouTube modal (CSP-safe) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- spotlight carousel ---------- */
  var spot = $('.spotlight');
  if (spot) {
    var slides = $$('.spot', spot), dots = $$('.spot-dot', spot), cur = 0, timer = null, MS = 7000;
    spot.style.setProperty('--spot-ms', MS + 'ms');
    var restart = function () { clearTimeout(timer); if (!reduce && !spot.classList.contains('paused')) timer = setTimeout(function () { go(cur + 1); }, MS); };
    var go = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('on', j === cur); s.setAttribute('aria-hidden', j === cur ? 'false' : 'true'); if ('inert' in s) s.inert = j !== cur; });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === cur); var bar = d.firstChild; if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; } });
      restart();
    };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    spot.addEventListener('mouseenter', function () { spot.classList.add('paused'); clearTimeout(timer); });
    spot.addEventListener('mouseleave', function () { spot.classList.remove('paused'); restart(); });
    var sx = null;
    spot.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    spot.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); sx = null; });
    document.addEventListener('keydown', function (e) {
      if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      var r = spot.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1);
    });
    go(0);
  }

  /* ---------- library filters ---------- */
  var cards = $$('.gcard'), q = $('#q'), result = $('#result'), empty = $('#empty');
  var state = { status: 'all', platform: null, genre: null, text: '' };
  var apply = function () {
    var n = 0;
    cards.forEach(function (c) {
      var ok = (state.status === 'all' || c.dataset.status === state.status) &&
        (!state.platform || (' ' + c.dataset.platforms + ' ').indexOf(' ' + state.platform + ' ') > -1) &&
        (!state.genre || c.dataset.genre === state.genre) &&
        (!state.text || c.dataset.name.indexOf(state.text) > -1);
      c.classList.toggle('hide', !ok); if (ok) { n++; c.classList.add('in'); }
    });
    var bits = [];
    if (state.status !== 'all') bits.push({ live: 'out now', soon: 'coming soon', dev: 'in development' }[state.status]);
    if (state.platform) bits.push('live on ' + (state.platform === 'ios' ? 'iOS' : 'Android'));
    if (state.genre) bits.push(state.genre);
    if (state.text) bits.push('matching “' + state.text + '”');
    result.textContent = 'Showing ' + n + ' of ' + cards.length + ' games' + (bits.length ? ' · ' + bits.join(' · ') : '');
    empty.hidden = n > 0;
  };
  var setPressed = function (group, btn) { group.forEach(function (b) { var on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
  var stBtns = $$('.chip[data-status]'), plBtns = $$('.chip[data-platform]'), geBtns = $$('.chip[data-genre]');
  stBtns.forEach(function (b) { b.addEventListener('click', function () { state.status = b.dataset.status; setPressed(stBtns, b); apply(); }); });
  plBtns.forEach(function (b) { b.addEventListener('click', function () { var same = state.platform === b.dataset.platform; state.platform = same ? null : b.dataset.platform; setPressed(plBtns, same ? null : b); apply(); }); });
  geBtns.forEach(function (b) { b.addEventListener('click', function () { var same = state.genre === b.dataset.genre; state.genre = same ? null : b.dataset.genre; setPressed(geBtns, same ? null : b); apply(); }); });
  if (q) {
    q.addEventListener('input', function () { state.text = q.value.trim().toLowerCase(); apply(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; state.text = ''; apply(); q.blur(); }
    });
  }

  /* ---------- hover video previews (local trailers only) ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('.gcard[data-preview]').forEach(function (c) {
      var art = $('.gc-art', c), v = null, t = null;
      c.addEventListener('mouseenter', function () {
        t = setTimeout(function () {
          if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.src = c.dataset.preview; v.setAttribute('aria-hidden', 'true'); art.appendChild(v); }
          var p = v.play(); if (p && p.then) p.then(function () { v.classList.add('playing'); }).catch(function () {});
        }, 350);
      });
      c.addEventListener('mouseleave', function () { clearTimeout(t); if (v) { v.pause(); v.classList.remove('playing'); } });
    });
  }

  /* ---------- YouTube modal ---------- */
  var modal = $('#vmodal'), frame = $('#vframe'), box = modal && $('.vbox', modal), last = null;
  var open = function (id, vertical, from) {
    last = from; box.classList.toggle('vertical', !!vertical);
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    f.title = 'YouTube video player'; f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.innerHTML = ''; frame.appendChild(f); modal.hidden = false; document.body.classList.add('modal-open'); $('.vclose', modal).focus();
  };
  var close = function () { modal.hidden = true; frame.innerHTML = ''; document.body.classList.remove('modal-open'); if (last) last.focus(); };
  if (modal) {
    $$('[data-ytm]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(b.dataset.ytm, b.dataset.short === '1', b); }); });
    $('.vclose', modal).addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  }
})();
