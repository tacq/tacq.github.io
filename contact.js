/*
 * Contact page: player message form -> Google Form (owner's account) via HTTPS POST.
 * The site is static (GitHub Pages), so the Google Form is the backend: responses land in the owner's
 * Google Forms / Sheets with an email notification. The form id + entry ids below are PUBLIC identifiers
 * (anyone can see them on the public form), not secrets.
 *
 * Security:
 *  - no innerHTML / eval; all UI text via textContent.
 *  - every field validated against an allow-list (selects) or length/format limits before sending.
 *  - honeypot field + minimum time on page drop most bots; one send per page load, 60 s cooldown on retry.
 *  - URL prefill (?game=…&topic=…&platform=…) only accepts values that exist in the <select> options.
 *  - fails closed: with no endpoint configured the form is disabled.
 *  TODO(security): no server-side rate limiting / CAPTCHA is possible on a static site without a third-party
 *  service; Google Forms applies its own abuse protection. Move to a BFF (e.g. Cloud Run) if spam appears.
 */
(function () {
  'use strict';

  var CONFIG = {
    // Owner form "TACQ Games – Player Messages" (edit: docs.google.com/forms/d/1XSVCFiM69XDtpVb_NP9XfOa0JiytFw-3ug-bhynKfTs)
    endpoint: 'https://docs.google.com/forms/d/e/1FAIpQLScE2kxMtdBX5Nu-4sqeEpaR6XsN5jlbH8FwSM9VaNH_d1P-6w/formResponse',
    entries: {
      name: 'entry.1585845259',
      email: 'entry.1286518620',
      game: 'entry.1132110871',
      platform: 'entry.1385719949',
      player_id: 'entry.62458821',
      topic: 'entry.1588897830',
      message: 'entry.1432583116'
    }
  };

  var form = document.getElementById('msg-form');
  if (!form) return;
  var statusEl = document.getElementById('msg-status');
  var sendBtn = document.getElementById('msg-send');
  var msgEl = document.getElementById('f-msg');
  var countEl = document.getElementById('f-msg-count');
  var loadedAt = Date.now();
  var lastFailAt = 0;
  var sent = false;

  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/;
  var PID_RE = /^[A-Za-z0-9-]{0,24}$/;

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  function configured() {
    if (!/^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/formResponse$/.test(CONFIG.endpoint)) return false;
    return Object.keys(CONFIG.entries).every(function (k) { return /^entry\.\d+$/.test(CONFIG.entries[k]); });
  }

  function optionValues(select) {
    return Array.prototype.map.call(select.options, function (o) { return o.value; });
  }

  function labelOf(select) {
    var o = select.options[select.selectedIndex];
    return o ? o.textContent : '';
  }

  // Prefill from the URL (links from game Settings / store review replies), allow-listed values only.
  (function prefill() {
    var params = new URLSearchParams(window.location.search);
    ['game', 'topic', 'platform'].forEach(function (key) {
      var v = params.get(key);
      var sel = form.elements[key];
      if (v && sel && optionValues(sel).indexOf(v) !== -1) sel.value = v;
    });
    var pid = params.get('pid');
    if (pid && PID_RE.test(pid)) form.elements.player_id.value = pid.toUpperCase();
  })();

  function updateCount() { countEl.textContent = String(msgEl.value.length); }
  msgEl.addEventListener('input', updateCount);
  updateCount();

  if (!configured()) {
    sendBtn.disabled = true;
    form.setAttribute('data-state', 'setup');
    setStatus('Messaging is being set up — please check back soon.', 'err');
    return;
  }
  form.setAttribute('data-state', 'ready');

  function markInvalid(el, bad) {
    if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }

  function validate() {
    var f = form.elements;
    var email = f.email.value.trim();
    var msg = f.message.value.trim();
    var pid = f.player_id.value.trim();
    var name = f.name.value.trim();
    var okEmail = EMAIL_RE.test(email) && email.length <= 120;
    var okMsg = msg.length >= 10 && msg.length <= 4000;
    var okPid = PID_RE.test(pid);
    var okName = name.length <= 60;
    var okSelects = ['topic', 'game', 'platform'].every(function (k) {
      return optionValues(f[k]).indexOf(f[k].value) !== -1;
    });
    markInvalid(f.email, !okEmail);
    markInvalid(f.message, !okMsg);
    markInvalid(f.player_id, !okPid);
    markInvalid(f.name, !okName);
    if (!okEmail) { f.email.focus(); return 'Please enter a valid email so I can reply.'; }
    if (!okMsg) { f.message.focus(); return 'Please write a message (at least 10 characters).'; }
    if (!okPid) { f.player_id.focus(); return 'Player IDs only use letters, numbers and dashes.'; }
    if (!okName) { f.name.focus(); return 'Name is too long.'; }
    if (!okSelects) return 'Please pick a topic, game and platform.';
    return '';
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (sent) return;
    var f = form.elements;
    // Bots: honeypot filled or submitted instantly -> pretend success, send nothing.
    if (f.website.value !== '' || Date.now() - loadedAt < 3000) {
      sent = true;
      sendBtn.disabled = true;
      setStatus('Thanks! Your message has been sent.', 'ok');
      return;
    }
    if (lastFailAt && Date.now() - lastFailAt < 60000) {
      setStatus('Please wait a minute before trying again.', 'err');
      return;
    }
    var err = validate();
    if (err) { setStatus(err, 'err'); return; }

    var body = new URLSearchParams();
    body.append(CONFIG.entries.topic, labelOf(f.topic));
    body.append(CONFIG.entries.game, labelOf(f.game));
    body.append(CONFIG.entries.platform, labelOf(f.platform));
    body.append(CONFIG.entries.player_id, f.player_id.value.trim().toUpperCase());
    body.append(CONFIG.entries.name, f.name.value.trim());
    body.append(CONFIG.entries.email, f.email.value.trim());
    body.append(CONFIG.entries.message, f.message.value.trim());

    sendBtn.disabled = true;
    setStatus('Sending…', '');
    // Google Forms sends no CORS headers: the response is opaque, so a resolved fetch == delivered.
    fetch(CONFIG.endpoint, {
      method: 'POST',
      mode: 'no-cors',
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      body: body
    }).then(function () {
      sent = true;
      form.reset();
      updateCount();
      setStatus('Thanks! Your message has been sent — I usually reply within a few days.', 'ok');
    }).catch(function () {
      lastFailAt = Date.now();
      sendBtn.disabled = false;
      setStatus('Sorry, the message could not be sent. Check your connection and try again in a minute.', 'err');
    });
  });
})();
