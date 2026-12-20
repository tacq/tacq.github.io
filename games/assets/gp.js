/* TACQ Games — shared interactive engine for game detail pages (CSP-safe, no inline code).
   Features: themed particle canvas, scroll reveal, 3D tilt, parallax, carousel, lightbox,
   lite YouTube embeds, and per-game "try it" mini toys selected by data-widget. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- accent vars from data attributes (no inline styles needed) ---------- */
  $$('[data-accent]').forEach(function (n) { n.style.setProperty('--card-accent', n.getAttribute('data-accent')); });
  $$('[data-bg]').forEach(function (n) { n.style.backgroundImage = 'url("' + n.getAttribute('data-bg').replace(/["\\]/g, '') + '")'; });

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.05, rootMargin: '0px 0px 60px 0px' });
    revealEls.forEach(function (n, i) { n.style.setProperty('--d', ((n.dataset.delay || (i % 4)) * 50) + 'ms'); io.observe(n); });
  } else { revealEls.forEach(function (n) { n.classList.add('in'); }); }

  /* ---------- 3D tilt + glare ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach(function (n) {
      var max = parseFloat(n.dataset.tilt) || 8;
      n.addEventListener('pointermove', function (ev) {
        var r = n.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        n.style.setProperty('--rx', ((0.5 - y) * max).toFixed(2) + 'deg');
        n.style.setProperty('--ry', ((x - 0.5) * max).toFixed(2) + 'deg');
        n.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        n.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        n.classList.add('tilting');
      });
      n.addEventListener('pointerleave', function () {
        n.style.setProperty('--rx', '0deg'); n.style.setProperty('--ry', '0deg'); n.classList.remove('tilting');
      });
    });
  }

  /* ---------- scroll parallax + hero pointer parallax ---------- */
  var para = $$('[data-parallax]');
  if (para.length && !reduce) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        para.forEach(function (n) { n.style.setProperty('--py', (y * parseFloat(n.dataset.parallax)).toFixed(1) + 'px'); });
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  var hero = $('.gp-hero');
  if (hero && !reduce) {
    hero.addEventListener('pointermove', function (ev) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (((ev.clientX - r.left) / r.width) - 0.5).toFixed(3));
      hero.style.setProperty('--my', (((ev.clientY - r.top) / r.height) - 0.5).toFixed(3));
    });
  }

  /* ---------- nav shadow on scroll ---------- */
  var nav = $('.gp-nav');
  if (nav) {
    var navf = function () { nav.classList.toggle('scrolled', window.scrollY > 30); };
    window.addEventListener('scroll', navf, { passive: true }); navf();
  }

  /* ---------- themed particle canvas ---------- */
  var cv = $('#fx');
  if (cv && !reduce) {
    var ctx = cv.getContext('2d');
    var kind = document.body.dataset.fx || 'motes';
    var css = getComputedStyle(document.body);
    var cols = [css.getPropertyValue('--fx1').trim() || '#fff', css.getPropertyValue('--fx2').trim() || '#fff', css.getPropertyValue('--fx3').trim() || '#fff'];
    var W, H, DPR = Math.min(window.devicePixelRatio || 1, 2), parts = [];
    var counts = { rain: 110, stars: 120, neon: 40, sprinkles: 46, leaves: 26, dust: 60, petals: 30, embers: 50, motes: 55, steam: 18, hexpetals: 28, suits: 26 };
    var N = counts[kind] || 50;
    if (window.innerWidth < 700) N = Math.round(N * 0.55);
    var resize = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); };
    var spawn = function (p, init) {
      p.x = rnd(0, W); p.y = init ? rnd(0, H) : (kind === 'embers' || kind === 'steam' || kind === 'motes' ? H + 10 : -20);
      p.s = rnd(0.6, 1.4); p.c = pick(cols); p.a = rnd(0.25, 0.9); p.r = rnd(0, Math.PI * 2); p.vr = rnd(-0.02, 0.02); p.t = rnd(0, 100);
      switch (kind) {
        case 'rain': p.vx = -1.2; p.vy = rnd(9, 15); p.l = rnd(10, 22); p.a = rnd(0.12, 0.35); break;
        case 'stars': p.vx = 0; p.vy = rnd(0.02, 0.15); p.z = rnd(0.5, 2.2); break;
        case 'neon': p.vx = rnd(-0.3, 0.3); p.vy = rnd(-0.3, 0.3); p.z = rnd(2, 5); p.sh = pick(['sq', 'tri', 'ci', 'x']); break;
        case 'sprinkles': p.vx = rnd(-0.4, 0.4); p.vy = rnd(0.6, 1.6); p.l = rnd(6, 11); break;
        case 'leaves': case 'petals': case 'hexpetals': p.vx = rnd(-0.6, 0.9); p.vy = rnd(0.5, 1.3); p.z = rnd(5, 10); break;
        case 'embers': p.vx = rnd(-0.4, 0.4); p.vy = -rnd(0.5, 1.6); p.z = rnd(1, 2.6); break;
        case 'steam': p.vx = rnd(-0.2, 0.2); p.vy = -rnd(0.3, 0.7); p.z = rnd(18, 40); p.a = rnd(0.05, 0.14); break;
        case 'suits': p.vx = rnd(-0.3, 0.3); p.vy = rnd(0.3, 0.8); p.z = rnd(9, 15); p.g = pick(['☀', '☾', '✦', '❦']); break;
        case 'dust': p.vx = rnd(-0.15, 0.15); p.vy = rnd(-0.1, 0.15); p.z = rnd(0.6, 2); break;
        default: p.vx = rnd(-0.2, 0.2); p.vy = -rnd(0.2, 0.6); p.z = rnd(1, 2.4);
      }
      return p;
    };
    var init = function () { resize(); parts = []; for (var i = 0; i < N; i++) parts.push(spawn({}, true)); };
    var draw = function (p) {
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.strokeStyle = p.c;
      switch (kind) {
        case 'rain': ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 1.5, p.y + p.l); ctx.stroke(); break;
        case 'stars': ctx.globalAlpha = p.a * (0.55 + 0.45 * Math.sin(p.t * 0.05)); ctx.beginPath(); ctx.arc(p.x, p.y, p.z, 0, 7); ctx.fill(); break;
        case 'neon':
          ctx.lineWidth = 1.6; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.a * 0.6; ctx.beginPath();
          if (p.sh === 'sq') ctx.rect(-p.z, -p.z, p.z * 2, p.z * 2);
          else if (p.sh === 'tri') { ctx.moveTo(0, -p.z); ctx.lineTo(p.z, p.z); ctx.lineTo(-p.z, p.z); ctx.closePath(); }
          else if (p.sh === 'ci') ctx.arc(0, 0, p.z, 0, 7);
          else { ctx.moveTo(-p.z, -p.z); ctx.lineTo(p.z, p.z); ctx.moveTo(p.z, -p.z); ctx.lineTo(-p.z, p.z); }
          ctx.stroke(); ctx.restore(); break;
        case 'sprinkles': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.lineCap = 'round'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-p.l / 2, 0); ctx.lineTo(p.l / 2, 0); ctx.stroke(); ctx.restore(); break;
        case 'leaves': case 'petals':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, 0.55 + 0.45 * Math.sin(p.t * 0.04)); ctx.beginPath();
          ctx.ellipse(0, 0, p.z, p.z * (kind === 'petals' ? 0.55 : 0.42), 0, 0, 7); ctx.fill(); ctx.restore(); break;
        case 'hexpetals':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.beginPath();
          for (var k = 0; k < 6; k++) { var an = k * Math.PI / 3; ctx[k ? 'lineTo' : 'moveTo'](Math.cos(an) * p.z * 0.7, Math.sin(an) * p.z * 0.7); }
          ctx.closePath(); ctx.fill(); ctx.restore(); break;
        case 'steam': var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.z); g.addColorStop(0, p.c); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.z, 0, 7); ctx.fill(); break;
        case 'suits': ctx.font = p.z + 'px serif'; ctx.globalAlpha = p.a * 0.5; ctx.fillText(p.g, p.x, p.y); break;
        default: ctx.shadowBlur = 8; ctx.shadowColor = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.z, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      }
    };
    var running = true;
    var loop = function () {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i]; p.t++; p.r += p.vr;
        p.x += p.vx + (kind === 'leaves' || kind === 'petals' || kind === 'hexpetals' ? Math.sin(p.t * 0.02) * 0.6 : 0);
        p.y += p.vy;
        if (kind === 'neon' || kind === 'dust') { if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20; }
        else if (p.y > H + 30 || p.y < -40 || p.x < -40 || p.x > W + 40) spawn(p, false);
        draw(p);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    };
    init(); loop();
    window.addEventListener('resize', init);
    document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) loop(); });
  }

  /* ---------- lite YouTube embeds ---------- */
  function ytEmbed(host, id) {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    f.title = host.getAttribute('aria-label') || 'YouTube video';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    host.innerHTML = ''; host.appendChild(f); host.classList.add('playing');
  }
  $$('[data-yt]').forEach(function (b) {
    b.addEventListener('click', function (ev) { ev.preventDefault(); var t = b.dataset.target ? $(b.dataset.target) : b; ytEmbed(t, b.dataset.yt); if (t !== b) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); });
  });

  /* ---------- carousel ---------- */
  $$('.carousel').forEach(function (c) {
    var track = $('.car-track', c), prev = $('.car-prev', c), next = $('.car-next', c), dotsBox = $('.car-dots', c);
    if (!track) return;
    var slides = $$('.car-slide', track);
    var step = function () { return slides[0] ? slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 16) : 300; };
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    var dots = [];
    if (dotsBox) slides.forEach(function (s, i) {
      var d = el('button', 'car-dot'); d.type = 'button'; d.setAttribute('aria-label', 'Go to screenshot ' + (i + 1));
      d.addEventListener('click', function () { track.scrollTo({ left: s.offsetLeft - track.offsetLeft, behavior: 'smooth' }); });
      dotsBox.appendChild(d); dots.push(d);
    });
    var upd = function () {
      var x = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      slides.forEach(function (s, i) { var cx = s.offsetLeft - track.offsetLeft + s.offsetWidth / 2, dd = Math.abs(cx - x); if (dd < bd) { bd = dd; best = i; } });
      slides.forEach(function (s, i) { s.classList.toggle('active', i === best); });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === best); });
    };
    track.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true }); upd();
    // drag to scroll (desktop)
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.classList.add('drag'); });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { down = false; track.classList.remove('drag'); });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox');
  if (lb) {
    var lbImg = $('.lb-img', lb), lbCap = $('.lb-cap', lb), group = [], idx = 0, lastFocus = null;
    var show = function () { var g = group[idx]; lbImg.src = g.src; lbImg.alt = g.alt; lbCap.textContent = g.cap + '  ·  ' + (idx + 1) + ' / ' + group.length; };
    var open = function (btn) {
      var name = btn.dataset.lb; var all = $$('[data-lb="' + name + '"]');
      group = all.map(function (b) { var im = $('img', b); return { src: b.dataset.full || im.src, alt: im.alt, cap: b.dataset.cap || im.alt }; });
      idx = all.indexOf(btn); lastFocus = btn; show(); lb.hidden = false; document.body.classList.add('lb-open'); $('.lb-close', lb).focus();
    };
    var close = function () { lb.hidden = true; document.body.classList.remove('lb-open'); if (lastFocus) lastFocus.focus(); };
    $$('[data-lb]').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', function () { idx = (idx - 1 + group.length) % group.length; show(); });
    $('.lb-next', lb).addEventListener('click', function () { idx = (idx + 1) % group.length; show(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') { idx = (idx - 1 + group.length) % group.length; show(); }
      if (e.key === 'ArrowRight') { idx = (idx + 1) % group.length; show(); }
    });
  }

  /* ---------- count-up numbers ---------- */
  $$('[data-count]').forEach(function (n) {
    var target = parseInt(n.dataset.count, 10), done = false;
    var run = function () {
      if (done) return; done = true; if (reduce) { n.textContent = target; return; }
      var t0 = performance.now();
      var f = function (t) { var k = Math.min(1, (t - t0) / 1100); n.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); o.disconnect(); } }); o.observe(n); } else run();
  });

  /* =====================================================================
     Per-game "try it" toys. Each one is tiny, self-contained, keyboard
     accessible and builds its DOM inside the [data-widget] host.
     ===================================================================== */
  function bar(host, label) { var w = el('div', 'tw-meter'); var l = el('span', 'tw-meter-l', label); var t = el('div', 'tw-meter-t'); var f = el('i'); t.appendChild(f); w.appendChild(l); w.appendChild(t); host.appendChild(w); return f; }
  function btn(txt, cls) { var b = el('button', 'tw-btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; return b; }
  function msg(host) { var m = el('p', 'tw-msg'); m.setAttribute('aria-live', 'polite'); host.appendChild(m); return m; }
  function pop(n) { n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }

  var W8 = {};

  /* Echoes of Evidence — find the statement that cannot be true */
  W8.contradiction = function (h) {
    var cards = [
      { k: 'RECORD', t: 'Studio door log', b: 'Door opened 21:04 with Mira\'s badge. Closed 21:06.', lie: false },
      { k: 'RECORD', t: 'Lobby camera', b: 'Rowan seen entering the lobby at 21:10, umbrella dripping.', lie: false },
      { k: 'STATEMENT', t: 'Rowan', b: '"I was home by nine. I never came back to the studio that night."', lie: true },
      { k: 'STATEMENT', t: 'Mira', b: '"I grabbed my sketchbook around nine and left right away."', lie: false }
    ];
    var grid = el('div', 'tw-cards'); var m = msg(h); m.textContent = 'Records never lie. People sometimes do. Tap the statement that can\'t be true.';
    var solved = false;
    cards.forEach(function (c) {
      var b = el('button', 'tw-case'); b.type = 'button';
      b.appendChild(el('span', 'tw-case-k', c.k)); b.appendChild(el('strong', null, c.t)); b.appendChild(el('span', 'tw-case-b', c.b));
      b.addEventListener('click', function () {
        if (solved) return;
        if (c.lie) { solved = true; b.classList.add('caught'); h.classList.add('solved'); m.textContent = 'Contradiction! The lobby camera puts Rowan back at 21:10. CASE CLOSED.'; }
        else { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); m.textContent = c.k === 'RECORD' ? 'Records are always true — look at what people claimed instead.' : 'Mira\'s story matches the door log. Keep looking.'; }
      });
      grid.appendChild(b);
    });
    h.insertBefore(grid, m);
    var stamp = el('div', 'tw-stamp', 'CASE CLOSED'); h.appendChild(stamp);
  };

  /* Lost & Found Lab — route the object to its owner */
  W8.owner = function (h) {
    var rounds = [
      { o: '🔑 Brass key', clues: ['Tag: "M."', 'Locker 12'], owners: [['Mira', 'Initial M · Locker 12'], ['Milo', 'Initial M · Locker 7'], ['Oscar', 'Initial O · Locker 12']], a: 0 },
      { o: '🥽 Swim goggles', clues: ['Green strap', 'Triangle tag'], owners: [['Nia', 'Green · Triangle'], ['Hana', 'Green · Square'], ['Oscar', 'Red · Triangle']], a: 0 },
      { o: '🧢 Rubber cap', clues: ['Initial O', 'Red square tag'], owners: [['Milo', 'Initial M · Red'], ['Oscar', 'Initial O · Red square'], ['Nia', 'Initial N · Green']], a: 1 }
    ];
    var r = 0, score = 0;
    var item = el('div', 'tw-item'); var clues = el('div', 'tw-clues'); var row = el('div', 'tw-owners'); var m = msg(h);
    h.appendChild(item); h.appendChild(clues); h.appendChild(row); h.appendChild(m);
    var render = function () {
      var R = rounds[r]; item.textContent = R.o; pop(item); clues.innerHTML = ''; row.innerHTML = '';
      R.clues.forEach(function (c) { clues.appendChild(el('span', 'tw-chip', '🔍 ' + c)); });
      R.owners.forEach(function (o, i) {
        var b = el('button', 'tw-owner'); b.type = 'button'; b.appendChild(el('strong', null, o[0])); b.appendChild(el('span', null, o[1]));
        b.addEventListener('click', function () {
          if (i === R.a) { score++; b.classList.add('ok'); m.textContent = '✓ Returned to ' + o[0] + '! Every clue matches.'; setTimeout(function () { r = (r + 1) % rounds.length; if (r === 0) m.textContent = 'All ' + score + ' items reunited — the lab shelf glows. Play again?'; score = r === 0 ? 0 : score; render(); }, 900); }
          else { b.classList.add('no'); m.textContent = '✗ One clue contradicts ' + o[0] + ' — check the tags again.'; }
        });
        row.appendChild(b);
      });
    };
    render();
  };

  /* Merge ladders — Cosmic Merge / PackForge / Whisker Café / HexaBloom */
  W8.merge = function (h) {
    var tiers = (h.dataset.tiers || '').split('|').map(function (s) { var p = s.split(':'); return { g: p[0], n: p[1] || '' }; });
    var board = [0, 0, 0, 0, 0, 1], score = 0, best = 0;
    var ladder = el('div', 'tw-ladder'); tiers.forEach(function (t, i) { var s = el('span', 'tw-rung', t.g); s.title = t.n; ladder.appendChild(s); });
    var grid = el('div', 'tw-merge'); var ctr = el('div', 'tw-row'); var drop = btn(h.dataset.drop || 'Drop'); var reset = btn('Reset', 'ghost');
    var sc = el('span', 'tw-score', 'Score 0'); ctr.appendChild(drop); ctr.appendChild(reset); ctr.appendChild(sc);
    var m = msg(h); m.textContent = h.dataset.hint || 'Tap two matching pieces to merge them into the next tier.';
    h.appendChild(ladder); h.appendChild(grid); h.appendChild(ctr); h.appendChild(m);
    var sel = -1;
    var render = function () {
      grid.innerHTML = '';
      board.forEach(function (v, i) {
        var b = el('button', 'tw-piece t' + v + (i === sel ? ' sel' : '')); b.type = 'button';
        b.textContent = tiers[v] ? tiers[v].g : ''; b.title = tiers[v] ? tiers[v].n : '';
        b.addEventListener('click', function () {
          if (sel === -1) { sel = i; render(); return; }
          if (sel === i) { sel = -1; render(); return; }
          if (board[sel] === board[i] && board[i] < tiers.length - 1) {
            var nv = board[i] + 1, ni = sel < i ? i - 1 : i; board[i] = nv; board.splice(sel, 1); score += Math.pow(2, nv) * 10; sel = -1;
            if (nv > best) { best = nv; }
            m.textContent = nv === tiers.length - 1 ? '🌟 ' + (h.dataset.win || 'Maximum tier reached!') : 'Merged into ' + tiers[nv].n + '!';
            render(); var nb = grid.children[ni]; if (nb) pop(nb);
          } else { sel = i; render(); }
          sc.textContent = 'Score ' + score;
          var rungs = ladder.children; for (var k = 0; k < rungs.length; k++) rungs[k].classList.toggle('lit', k <= best);
        });
        grid.appendChild(b);
      });
    };
    drop.addEventListener('click', function () {
      if (board.length >= 12) { m.textContent = 'The board is full — merge something first!'; return; }
      board.push(Math.random() < 0.65 ? 0 : 1); render(); pop(grid.lastChild);
    });
    reset.addEventListener('click', function () { board = [0, 0, 0, 0, 0, 1]; score = 0; best = 0; sel = -1; sc.textContent = 'Score 0'; render(); });
    render();
  };

  /* Pocket Arcade — cabinet with 4 game tabs + a one-tap Sky Stack timing toy */
  W8.arcade = function (h) {
    var tabs = $$('.tw-tab', h), panes = $$('.tw-pane', h);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { tabs.forEach(function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-selected', j === i); }); panes.forEach(function (p, j) { p.hidden = j !== i; }); });
    });
    var stack = $('.tw-stack', h); if (!stack) return;
    var tower = $('.tw-tower', stack), mover = $('.tw-mover', stack), tap = $('.tw-tap', stack), m = $('.tw-msg', stack);
    var w = 60, x = 0, dir = 1, lastX = 20, lastW = 60, h2 = 0, alive = true, raf;
    var tick = function () { x += dir * 0.9; if (x > 100 - w || x < 0) dir *= -1; mover.style.left = x + '%'; mover.style.width = w + '%'; raf = requestAnimationFrame(tick); };
    tap.addEventListener('click', function () {
      if (!alive) { tower.innerHTML = ''; w = 60; lastX = 20; lastW = 60; h2 = 0; alive = true; m.textContent = 'Tap to drop the slab!'; tap.textContent = 'DROP'; return; }
      var l = Math.max(x, lastX), r = Math.min(x + w, lastX + lastW), ov = r - l;
      if (ov <= 0) { alive = false; m.textContent = 'Missed! Tower height: ' + h2 + '. Tap to retry.'; tap.textContent = 'RETRY'; return; }
      var s = el('i', Math.abs(x - lastX) < 1.5 ? 'gold' : ''); s.style.left = l + '%'; s.style.width = ov + '%'; s.style.bottom = (h2 * 14) + 'px'; tower.appendChild(s);
      if (Math.abs(x - lastX) < 1.5) { m.textContent = '★ Perfect! Golden slab!'; } else m.textContent = 'Height ' + (h2 + 1);
      lastX = l; lastW = ov; w = ov; h2++;
      if (h2 > 9) { tower.innerHTML = ''; h2 = 0; m.textContent = 'Sky high! Tower reset — keep going.'; }
    });
    if (!reduce) tick();
  };

  /* Mochi Parade — choose gates, grow the crowd, beat the boss */
  W8.gates = function (h) {
    var crowd = 5, step = 0, need = 60;
    var top = el('div', 'tw-row'); var cnt = el('span', 'tw-crowd', '🍡 × 5'); var st = el('span', 'tw-score', 'Gate 1 / 5'); top.appendChild(cnt); top.appendChild(st);
    var lane = el('div', 'tw-gates'); var m = msg(h); var squad = el('div', 'tw-squad');
    h.appendChild(top); h.appendChild(squad); h.appendChild(lane); h.appendChild(m);
    var mk = function () { var r = Math.random(); if (r < 0.35) return { op: '×', v: pick([2, 2, 3]) }; if (r < 0.8) return { op: '+', v: pick([5, 8, 10, 15]) }; return { op: '−', v: pick([3, 6, 9]) }; };
    var drawSquad = function () { squad.textContent = '🍡'.repeat(Math.min(crowd, 40)) + (crowd > 40 ? ' +' + (crowd - 40) : ''); };
    var render = function () {
      lane.innerHTML = ''; drawSquad();
      if (step >= 5) {
        var win = crowd >= need; lane.appendChild(el('div', 'tw-boss' + (win ? ' beat' : ''), win ? '👑 Jelly King defeated!' : '👑 Jelly King wobbles on…'));
        m.textContent = win ? 'Your ' + crowd + '-mochi parade overwhelmed the boss! (needed ' + need + ')' : 'Only ' + crowd + ' mochi — the boss needed ' + need + '. Try smarter gates!';
        var again = btn('Run again'); again.addEventListener('click', function () { crowd = 5; step = 0; st.textContent = 'Gate 1 / 5'; cnt.textContent = '🍡 × 5'; m.textContent = ''; render(); }); lane.appendChild(again); return;
      }
      [mk(), mk()].forEach(function (g) {
        var b = el('button', 'tw-gate ' + (g.op === '−' ? 'bad' : g.op === '×' ? 'mul' : 'add'), g.op + g.v); b.type = 'button';
        b.addEventListener('click', function () {
          crowd = Math.max(1, g.op === '×' ? crowd * g.v : g.op === '+' ? crowd + g.v : crowd - g.v);
          step++; cnt.textContent = '🍡 × ' + crowd; pop(cnt); st.textContent = step < 5 ? 'Gate ' + (step + 1) + ' / 5' : 'Boss!'; render();
        });
        lane.appendChild(b);
      });
      m.textContent = 'Pick a gate — reach ' + need + ' mochi before the boss.';
    };
    render();
  };

  /* GreenGrid — balance five linked systems */
  W8.balance = function (h) {
    var defs = [['solar', '☀️ Solar farms', 40], ['battery', '🔋 Batteries', 30], ['recycle', '♻️ Recycling', 30], ['roads', '🛣️ Road links', 40]];
    var vals = {}; var box = el('div', 'tw-sliders'); var meters = el('div', 'tw-meters');
    var fp = bar(meters, '⚡ Power'), fw = bar(meters, '🗑️ Waste'), ft = bar(meters, '🚚 Throughput');
    var city = el('div', 'tw-city', '🏝️🏙️🏝️'); var m = msg(h);
    defs.forEach(function (d) {
      var lab = el('label', 'tw-slider'); var s = document.createElement('input'); s.type = 'range'; s.min = 0; s.max = 100; s.value = d[2]; vals[d[0]] = d[2];
      lab.appendChild(el('span', null, d[1])); lab.appendChild(s); box.appendChild(lab);
      s.addEventListener('input', function () { vals[d[0]] = +s.value; upd(); });
    });
    h.appendChild(city); h.appendChild(box); h.appendChild(meters); h.appendChild(m);
    var upd = function () {
      var power = Math.min(100, vals.solar * 0.7 + vals.battery * 0.5);
      var waste = Math.max(0, 70 - vals.recycle * 0.8 + vals.roads * 0.15);
      var thr = Math.min(100, Math.min(power, vals.roads + 20) * 0.9 + vals.recycle * 0.1);
      fp.style.width = power + '%'; fw.style.width = waste + '%'; ft.style.width = thr + '%';
      fw.parentNode.classList.toggle('warn', waste > 45); fp.parentNode.classList.toggle('warn', power < 40);
      var ok = power >= 55 && waste <= 30 && thr >= 55;
      city.classList.toggle('thrive', ok);
      m.textContent = ok ? '🌿 City running smoothly — every number is green!' : power < 55 ? 'Bottleneck: not enough power. Solar dips at night — batteries help.' : waste > 30 ? 'Bottleneck: waste is piling up. Recycling turns it back into materials.' : 'Bottleneck: goods are stuck. Better roads speed deliveries to the Hub.';
    };
    upd();
  };

  /* Swordsong — flawless parry timing */
  W8.parry = function (h) {
    var arena = el('div', 'tw-arena'); var ring = el('div', 'tw-ring'); var core = el('div', 'tw-core', '劍'); arena.appendChild(ring); arena.appendChild(core);
    var posture = bar(h, 'Enemy posture'); var b = btn('PARRY  (Space)'); var m = msg(h); var streak = 0, p = 0, t0 = performance.now(), period = 1500, raf;
    h.insertBefore(arena, posture.parentNode.parentNode); h.appendChild(b); h.appendChild(m);
    m.textContent = 'Strike exactly as the ink ring closes on the blade.';
    var phase = function () { return ((performance.now() - t0) % period) / period; };
    var tick = function () { var k = phase(); ring.style.transform = 'scale(' + (2.6 - k * 1.9).toFixed(3) + ')'; ring.style.opacity = (0.25 + k * 0.75).toFixed(2); raf = requestAnimationFrame(tick); };
    var parry = function () {
      var k = phase(), d = Math.abs(k - 0.79);
      if (d < 0.05) { streak++; p = Math.min(100, p + 25); m.textContent = '✦ FLAWLESS PARRY ✦  Guard Qi shattered ×' + streak; arena.classList.remove('flash'); void arena.offsetWidth; arena.classList.add('flash'); }
      else if (d < 0.12) { p = Math.min(100, p + 10); m.textContent = 'Parry — a little ' + (k < 0.79 ? 'early' : 'late') + '.'; }
      else { streak = 0; p = Math.max(0, p - 15); m.textContent = 'Mistimed! The blade slips past your guard.'; }
      posture.style.width = p + '%';
      if (p >= 100) { m.textContent = '魂断 Soulsever! Posture broken — the duel is yours.'; p = 0; setTimeout(function () { posture.style.width = '0%'; }, 900); }
      t0 = performance.now() - 0.79 * period - period * 0.4; // reset phase
    };
    b.addEventListener('click', parry);
    h.tabIndex = 0; h.addEventListener('keydown', function (e) { if (e.code === 'Space') { e.preventDefault(); parry(); } });
    if (!reduce) tick(); else ring.style.transform = 'scale(1)';
  };

  /* DiceSpire — roll, lock, outsmart */
  W8.dice = function (h) {
    var faces = [['⚔️', 'atk', 6], ['⚔️', 'atk', 4], ['🛡️', 'def', 5], ['🛡️', 'def', 3], ['✨', 'mana', 1], ['💥', 'crit', 9]];
    var dice = [0, 0, 0].map(function () { return { f: pick(faces), lock: false }; }), rolls = 2;
    var foe = el('div', 'tw-foe', '💀 Bone Artificer — intent: ⚔️ 8 dmg'); var row = el('div', 'tw-dice'); var ctr = el('div', 'tw-row');
    var rb = btn('Reroll (2)'); var eb = btn('End turn', 'ghost'); ctr.appendChild(rb); ctr.appendChild(eb); var m = msg(h);
    h.appendChild(foe); h.appendChild(row); h.appendChild(ctr); h.appendChild(m);
    var hp = 24;
    var render = function () {
      row.innerHTML = '';
      dice.forEach(function (d) {
        var b = el('button', 'tw-die' + (d.lock ? ' lock' : '')); b.type = 'button'; b.appendChild(el('span', 'g', d.f[0])); b.appendChild(el('span', 'v', d.f[2]));
        b.setAttribute('aria-pressed', d.lock); b.title = d.lock ? 'Locked — tap to unlock' : 'Tap to lock';
        b.addEventListener('click', function () { d.lock = !d.lock; render(); }); row.appendChild(b);
      });
      var atk = 0, def = 0; dice.forEach(function (d) { if (d.f[1] === 'atk' || d.f[1] === 'crit') atk += d.f[2]; if (d.f[1] === 'def') def += d.f[2]; });
      m.textContent = 'Preview: deal ' + atk + ' · block ' + def + (def >= 8 ? ' — lethal damage fully blocked!' : ' — you would take ' + (8 - def) + '.') + ' Tap dice to lock.';
      rb.textContent = 'Reroll (' + rolls + ')'; rb.disabled = rolls <= 0;
    };
    rb.addEventListener('click', function () { if (rolls <= 0) return; rolls--; dice.forEach(function (d) { if (!d.lock) d.f = pick(faces); }); render(); $$('.tw-die:not(.lock)', row).forEach(function (n) { n.classList.add('roll'); }); });
    eb.addEventListener('click', function () {
      var atk = 0; dice.forEach(function (d) { if (d.f[1] === 'atk' || d.f[1] === 'crit') atk += d.f[2]; });
      hp = Math.max(0, hp - atk); foe.textContent = hp > 0 ? '💀 Bone Artificer — HP ' + hp + ' / 24 — intent: ⚔️ 8 dmg' : '🏆 Floor cleared! The spire climbs higher…';
      pop(foe); if (hp <= 0) hp = 24; rolls = 2; dice.forEach(function (d) { d.lock = false; d.f = pick(faces); }); render();
    });
    render();
  };

  /* Arcana Hand — deal five cards, score Chips × Mult */
  W8.deal = function (h) {
    var suits = [['☀', 'Sun', 'sun'], ['☾', 'Moon', 'moon'], ['🔥', 'Flame', 'flame'], ['❦', 'Leaf', 'leaf']];
    var hand = el('div', 'tw-hand'); var ctr = el('div', 'tw-row'); var db = btn('Deal hand'); var res = el('span', 'tw-score', 'Chips × Mult'); ctr.appendChild(db); ctr.appendChild(res); var m = msg(h);
    h.appendChild(hand); h.appendChild(ctr); h.appendChild(m); m.textContent = 'Deal five cards — pairs, runs and same-element flushes multiply your score.';
    db.addEventListener('click', function () {
      hand.innerHTML = ''; var cards = [];
      for (var i = 0; i < 5; i++) cards.push({ v: 1 + Math.floor(Math.random() * 9), s: pick(suits) });
      cards.forEach(function (c, i) {
        var d = el('div', 'tw-card ' + c.s[2]); d.appendChild(el('span', 'v', c.v)); d.appendChild(el('span', 's', c.s[0])); d.style.setProperty('--i', i); hand.appendChild(d);
        setTimeout(function () { d.classList.add('up'); }, 90 * i + 30);
      });
      var counts = {}, sc = {}; cards.forEach(function (c) { counts[c.v] = (counts[c.v] || 0) + 1; sc[c.s[1]] = (sc[c.s[1]] || 0) + 1; });
      var cv = Object.keys(counts).map(function (k) { return counts[k]; }).sort(function (a, b) { return b - a; });
      var vs = cards.map(function (c) { return c.v; }).sort(function (a, b) { return a - b; });
      var run = vs.every(function (v, i) { return i === 0 || v === vs[i - 1] + 1; });
      var flush = Object.keys(sc).some(function (k) { return sc[k] >= 5; }), elem = Object.keys(sc).some(function (k) { return sc[k] >= 3; });
      var name = 'High Card', chips = 5, mult = 1;
      if (flush && run) { name = 'Celestial Run'; chips = 100; mult = 8; } else if (cv[0] === 4) { name = 'Four of a Kind'; chips = 60; mult = 7; } else if (cv[0] === 3 && cv[1] === 2) { name = 'Full House'; chips = 40; mult = 4; } else if (flush) { name = 'Elemental Flush'; chips = 35; mult = 4; } else if (run) { name = 'Run'; chips = 30; mult = 4; } else if (cv[0] === 3) { name = 'Three of a Kind'; chips = 30; mult = 3; } else if (cv[0] === 2 && cv[1] === 2) { name = 'Two Pair'; chips = 20; mult = 2; } else if (cv[0] === 2) { name = 'Pair'; chips = 10; mult = 2; }
      var charm = elem ? 2 : 1; chips += vs.reduce(function (a, b) { return a + b; }, 0);
      res.textContent = name + ': ' + chips + ' × ' + (mult * charm) + ' = ' + (chips * mult * charm);
      m.textContent = elem ? '✦ Element Charm triggered (3+ same element) — Mult doubled!' : 'Tip: three cards of one element trigger an Element Charm.';
    });
  };

  $$('[data-widget]').forEach(function (h) { var f = W8[h.dataset.widget]; if (f) { try { f(h); } catch (e) { /* keep page usable */ } } });

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();
