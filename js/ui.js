/**
 * VOLUNTEERHUB — js/ui.js
 * Komponen antarmuka yang dipakai bersama oleh index.html dan admin.html:
 *   - VH.toast()      notifikasi (toast) beranimasi + ikon lucu + suara opsional
 *   - VH.sound        suara notifikasi buatan sendiri (Web Audio, tanpa file audio), default MATI
 *   - VH.openModal()  dialog dengan perangkap fokus, tombol Esc, dan animasi
 *   - VH.countTo()    animasi angka naik
 *   - VH.reveal()     animasi muncul saat scroll
 * Semua animasi menghormati prefers-reduced-motion. Semua fitur tetap jalan bila suara dimatikan.
 */
(function () {
  'use strict';

  var VH = window.VH = window.VH || {};
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(reduceMq && reduceMq.matches); }
  VH.reduced = reduced;

  /* ---------- Penyimpanan aman (bisa gagal di mode privat) ---------- */
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  VH.flash = {
    set: function (v) { try { window.sessionStorage.setItem('vh_flash', v); } catch (e) {} },
    take: function () {
      try { var v = window.sessionStorage.getItem('vh_flash'); window.sessionStorage.removeItem('vh_flash'); return v; }
      catch (e) { return null; }
    }
  };

  /* =====================================================
     SUARA — dibuat dengan Web Audio (nada sederhana buatan sendiri, bebas hak cipta)
     Aturan: default mati, tidak pernah diputar otomatis saat halaman dibuka,
     hanya diputar saat notifikasi muncul DAN pengguna sudah menyalakannya.
     ===================================================== */
  var SOUND_KEY = 'vh_sound';
  var audio = null;
  var sound = { enabled: lsGet(SOUND_KEY) === 'on' };

  function getAudio() {
    if (!audio) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audio = new AC(); } catch (e) { return null; }
    }
    if (audio.state === 'suspended' && audio.resume) { try { audio.resume(); } catch (e) {} }
    return audio;
  }

  // Tiap nada: [frekuensi Hz, mulai (detik), lama (detik), glide ke frekuensi (opsional)]
  var PATTERNS = {
    success: { type: 'sine',     vol: 0.07, notes: [[659.25, 0, .13], [830.61, .09, .13], [987.77, .18, .3, 1046.5]] },
    info:    { type: 'triangle', vol: 0.06, notes: [[783.99, 0, .16], [1046.5, .11, .28]] },
    error:   { type: 'triangle', vol: 0.07, notes: [[349.23, 0, .16], [261.63, .13, .32, 233.08]] },
    pop:     { type: 'sine',     vol: 0.05, notes: [[520, 0, .09, 780]] }
  };

  function play(kind) {
    if (!sound.enabled) return false;
    var p = PATTERNS[kind] || PATTERNS.info;
    var ac = getAudio();
    if (!ac) return false;
    try {
      var now = ac.currentTime;
      p.notes.forEach(function (n) {
        var o = ac.createOscillator();
        var g = ac.createGain();
        var t0 = now + n[1];
        o.type = p.type;
        o.frequency.setValueAtTime(n[0], t0);
        if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], t0 + n[2]);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(p.vol, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[2]);
        o.connect(g); g.connect(ac.destination);
        o.start(t0); o.stop(t0 + n[2] + 0.05);
      });
      return true;
    } catch (e) { return false; }
  }

  sound.play = play;
  sound.set = function (on, silent) {
    sound.enabled = !!on;
    lsSet(SOUND_KEY, on ? 'on' : 'off');
    syncSoundButtons();
    if (on && !silent) play('pop');           // contoh suara; dipicu klik pengguna
  };
  VH.sound = sound;

  function syncSoundButtons() {
    var list = document.querySelectorAll('[data-sound-toggle]');
    Array.prototype.forEach.call(list, function (b) {
      b.setAttribute('aria-pressed', String(sound.enabled));
      b.classList.toggle('is-on', sound.enabled);
      var lab = b.querySelector('.sound-label');
      if (lab) lab.textContent = sound.enabled ? 'Suara: hidup' : 'Suara: mati';
      b.setAttribute('title', sound.enabled ? 'Matikan suara notifikasi' : 'Nyalakan suara notifikasi');
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-sound-toggle]') : null;
    if (!b) return;
    sound.set(!sound.enabled);
    VH.toast('info', sound.enabled ? 'Suara notifikasi dinyalakan. Kamu bisa mematikannya kapan saja.' : 'Suara notifikasi dimatikan.', { title: sound.enabled ? 'Suara hidup' : 'Suara mati', sound: false, duration: 3500 });
  });
  document.addEventListener('DOMContentLoaded', syncSoundButtons);
  if (document.readyState !== 'loading') syncSoundButtons();

  /* =====================================================
     TOAST
     ===================================================== */
  var FACES = {
    // Wajah sederhana dengan ekspresi sesuai jenis notifikasi (SVG buatan sendiri)
    success: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="16" fill="currentColor" fill-opacity=".14"/><path d="M12.5 17.5q2.5-3.2 5 0M22.5 17.5q2.5-3.2 5 0"/><path d="M13.5 23.5q6.5 7.5 13 0" /><circle cx="11.5" cy="22.5" r="1.7" fill="currentColor" stroke="none" fill-opacity=".35"/><circle cx="28.5" cy="22.5" r="1.7" fill="currentColor" stroke="none" fill-opacity=".35"/></svg>',
    info: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="16" fill="currentColor" fill-opacity=".14"/><circle cx="14.5" cy="17" r="1.6" fill="currentColor" stroke="none"/><path d="M22.5 17.3q2.5-3 5 0"/><path d="M14 24q6 4.5 12 0"/><path d="M32 6.5v4M30 8.5h4" stroke-width="2"/></svg>',
    error: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="16" fill="currentColor" fill-opacity=".14"/><circle cx="14.5" cy="17" r="1.7" fill="currentColor" stroke="none"/><circle cx="25.5" cy="17" r="1.7" fill="currentColor" stroke="none"/><path d="M14 27q6-5 12 0"/><path d="M31 9.5q2 2.6 0 4.2-2-1.6 0-4.2z" fill="currentColor" fill-opacity=".45" stroke-width="1.4"/></svg>'
  };
  var TITLES = { success: 'Berhasil!', info: 'Info', error: 'Oops!' };
  var MAX_TOASTS = 4;

  VH.toast = function (type, message, opts) {
    opts = opts || {};
    if (!FACES[type]) type = 'info';
    var region = document.getElementById('toast-region');
    if (!region) return null;

    var box = document.createElement('div');
    box.className = 'toast toast-' + type;
    box.setAttribute('role', type === 'error' ? 'alert' : 'status');

    var icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = FACES[type];

    var body = document.createElement('div');
    body.className = 'toast-body';
    var title = document.createElement('strong');
    title.className = 'toast-title';
    title.textContent = opts.title || TITLES[type];
    var text = document.createElement('p');
    text.className = 'toast-text';
    text.textContent = message;
    body.appendChild(title); body.appendChild(text);

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast-close';
    close.setAttribute('aria-label', 'Tutup notifikasi');
    close.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

    var bar = document.createElement('span');
    bar.className = 'toast-timer';
    bar.setAttribute('aria-hidden', 'true');

    box.appendChild(icon); box.appendChild(body); box.appendChild(close); box.appendChild(bar);

    var duration = opts.duration || (type === 'error' ? 7000 : 5000);
    var timer = null, remaining = duration, startedAt = 0, gone = false;

    function remove() {
      if (gone) return; gone = true;
      clearTimeout(timer);
      if (reduced() || !box.parentNode) { if (box.parentNode) box.parentNode.removeChild(box); return; }
      box.classList.add('is-leaving');
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 260);
    }
    function start() { startedAt = Date.now(); clearTimeout(timer); timer = setTimeout(remove, remaining); bar.style.animationPlayState = 'running'; }
    function pause() { clearTimeout(timer); remaining -= (Date.now() - startedAt); bar.style.animationPlayState = 'paused'; }

    bar.style.animationDuration = duration + 'ms';
    close.addEventListener('click', remove);
    box.addEventListener('mouseenter', pause);
    box.addEventListener('mouseleave', start);
    box.addEventListener('focusin', pause);
    box.addEventListener('focusout', start);

    while (region.children.length >= MAX_TOASTS) region.removeChild(region.firstChild);
    region.appendChild(box);
    start();

    if (opts.sound !== false) play(type === 'success' ? 'success' : (type === 'error' ? 'error' : 'info'));
    return { close: remove };
  };

  /* =====================================================
     MODAL — perangkap fokus, Esc, klik latar, kembalikan fokus
     ===================================================== */
  var modalStack = [];
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  function visibleFocusables(root) {
    return Array.prototype.filter.call(root.querySelectorAll(FOCUSABLE), function (n) { return n.offsetParent !== null || n === document.activeElement; });
  }

  VH.openModal = function (el, opts) {
    opts = opts || {};
    var entry = { el: el, opener: document.activeElement, onClose: opts.onClose };
    modalStack.push(entry);
    el.hidden = false;
    document.body.classList.add('modal-open');
    void el.offsetWidth;                       // paksa reflow agar transisi berjalan
    el.classList.add('is-open');
    var target = opts.focus ? (typeof opts.focus === 'string' ? el.querySelector(opts.focus) : opts.focus) : null;
    if (!target) { var f = visibleFocusables(el); target = f[0] || el; }
    setTimeout(function () { if (target && target.focus) target.focus(); }, 30);
    return entry;
  };

  VH.closeModal = function (el) {
    var idx = -1;
    modalStack.forEach(function (m, i) { if (m.el === el) idx = i; });
    if (idx === -1) return;
    var entry = modalStack.splice(idx, 1)[0];
    el.classList.remove('is-open');
    function finish() {
      el.hidden = true;
      if (!modalStack.length) document.body.classList.remove('modal-open');
      if (entry.opener && entry.opener.focus && document.contains(entry.opener)) entry.opener.focus();
      if (entry.onClose) entry.onClose();
    }
    if (reduced()) finish(); else setTimeout(finish, 220);
  };

  document.addEventListener('keydown', function (e) {
    if (!modalStack.length) return;
    var top = modalStack[modalStack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); VH.closeModal(top.el); return; }
    if (e.key !== 'Tab') return;
    var f = visibleFocusables(top.el);
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !top.el.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !top.el.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener('mousedown', function (e) {
    if (!modalStack.length) return;
    var top = modalStack[modalStack.length - 1];
    if (e.target === top.el) VH.closeModal(top.el);   // klik di latar (bukan di dalam dialog)
  });

  /* =====================================================
     ANGKA NAIK
     ===================================================== */
  VH.countTo = function (el, to) {
    to = Number(to) || 0;
    if (reduced() || to === 0) { el.textContent = String(to); return; }
    var from = 0, dur = 700, t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (k < 1) requestAnimationFrame(step); else el.textContent = String(to);
    }
    requestAnimationFrame(step);
  };

  /* =====================================================
     MUNCUL SAAT SCROLL (progressive enhancement: tanpa JS semua konten tetap tampil)
     ===================================================== */
  VH.reveal = function (root) {
    var nodes = Array.prototype.slice.call((root || document).querySelectorAll('[data-reveal]:not(.is-in)'));
    if (!nodes.length) return;
    if (reduced() || !('IntersectionObserver' in window)) { nodes.forEach(function (n) { n.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    nodes.forEach(function (n) { io.observe(n); });
  };
})();
