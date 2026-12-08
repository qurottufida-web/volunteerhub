/**
 * VOLUNTEERHUB — js/script.js
 * Halaman publik (index.html): navigasi & transisi tampilan, animasi, validasi formulir (C4),
 * login admin, dan komunikasi ke backend PHP lewat js/api.js.
 * Komponen bersama (toast, suara, modal) ada di js/ui.js.
 */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* Notifikasi: pembungkus tipis ke VH.toast (js/ui.js) */
  function toast(type, message, title, opts) {
    var o = opts || {};
    if (title) o.title = title;
    if (window.VH && VH.toast) VH.toast(type, message, o);
  }

  /* =====================================================
     1. NAVIGASI & TAMPILAN
     ===================================================== */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var header = $('#site-header');
  var navToggle = $('#nav-toggle');
  var navMenu = $('#nav-menu');
  var viewHome = $('#view-home');
  var viewRegister = $('#view-register');
  var routeBar = $('#route-bar');
  var reduced = function () { return window.VH && VH.reduced && VH.reduced(); };

  function setMenu(open) {
    navMenu.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  }

  navToggle.addEventListener('click', function () {
    setMenu(!navMenu.classList.contains('is-open'));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) { setMenu(false); navToggle.focus(); }
  });
  // Klik di luar menu menutupnya (dropdown di HP)
  document.addEventListener('click', function (e) {
    if (navMenu.classList.contains('is-open') && !e.target.closest('.nav')) setMenu(false);
  });

  window.addEventListener('scroll', function () {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

  function runRouteBar() {
    if (!routeBar || reduced()) return;
    routeBar.classList.remove('is-running');
    void routeBar.offsetWidth;
    routeBar.classList.add('is-running');
  }

  var currentView = 'home';

  /** Ganti tampilan (beranda / pendaftaran) dengan transisi halus. */
  function showView(name, done) {
    var next = (name === 'register') ? viewRegister : viewHome;
    var prev = (name === 'register') ? viewHome : viewRegister;
    var swap = function () {
      prev.hidden = true; prev.classList.remove('view-leave');
      next.hidden = false;
      if (!reduced()) { next.classList.remove('view-enter'); void next.offsetWidth; next.classList.add('view-enter'); }
      currentView = name;
      var cta = $('#nav-daftar');
      if (cta) { if (name === 'register') cta.setAttribute('aria-current', 'page'); else cta.removeAttribute('aria-current'); }
      document.title = (name === 'register') ? 'Pendaftaran Relawan — VolunteerHub' : 'VolunteerHub — Connect. Contribute. Create Impact.';
      if (window.VH && VH.reveal) VH.reveal(next);
      if (done) done();
    };
    if (currentView === name && !next.hidden) { if (done) done(); return; }
    runRouteBar();
    if (reduced() || prev.hidden) { swap(); return; }
    prev.classList.add('view-leave');
    window.setTimeout(swap, 170);
  }

  function go(target, fromHistory) {
    setMenu(false);
    var key = target || 'top';
    if (!fromHistory) {
      var want = (key === 'top') ? '#top' : '#' + key;
      if (location.hash !== want) { try { history.pushState(null, '', want); } catch (e) {} }
    }
    if (key === 'daftar') {
      showView('register', function () { window.scrollTo({ top: 0, behavior: 'auto' }); });
      return;
    }
    var wasRegister = (currentView === 'register');
    showView('home', function () {
      var el = (key !== 'top') ? document.getElementById(key) : null;
      window.setTimeout(function () {
        var smooth = (!wasRegister && !reduced()) ? 'smooth' : 'auto';
        if (el) el.scrollIntoView({ behavior: smooth, block: 'start' });
        else window.scrollTo({ top: 0, behavior: smooth });
      }, 0);
    });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('[data-go]') : null;
    if (!link) return;
    e.preventDefault();
    var division = link.getAttribute('data-division');
    if (division) {
      var sel = form.elements['divisi'];
      sel.value = division;
      if (touched.divisi || sel.value) { touched.divisi = true; validateField('divisi'); }
    }
    go(link.getAttribute('data-go'));
  });

  // Tombol Kembali / Maju di browser (penting di HP) mengikuti tampilan
  function routeFromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'masuk') return;
    go(h || 'top', true);
  }
  window.addEventListener('popstate', routeFromHash);
  if ((location.hash || '') === '#daftar') routeFromHash();

  // Penanda menu aktif saat menggulir beranda
  if ('IntersectionObserver' in window) {
    var links = $$('.nav-link[data-go]');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || currentView !== 'home') return;
        links.forEach(function (l) { l.classList.toggle('is-current', l.getAttribute('data-go') === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'tentang', 'program', 'cara'].forEach(function (id) { var n = document.getElementById(id); if (n) spy.observe(n); });
  }

  if (window.VH && VH.reveal) VH.reveal(viewHome);

  /* =====================================================
     3. VALIDASI FORMULIR (C4)
     ===================================================== */
  var form = $('#reg-form');
  var btnSubmit = $('#btn-submit');
  var alertBox = $('#form-alert');

  var NAMES = ['nama', 'email', 'whatsapp', 'usia', 'kota', 'divisi', 'alasan', 'pengalaman', 'ketersediaan'];

  var RE_NAME = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]*$/;
  var RE_EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  var RE_WA = /^(\+62|62|0)8[1-9][0-9]{7,10}$/;

  // Batas dibaca dari atribut HTML agar satu sumber kebenaran
  var AGE_MIN = Number(form.elements['usia'].min) || 15;
  var AGE_MAX = Number(form.elements['usia'].max) || 60;
  var REASON_MIN = Number(form.elements['alasan'].getAttribute('minlength')) || 30;
  var REASON_MAX = Number(form.elements['alasan'].getAttribute('maxlength')) || 500;
  var EXP_MAX = Number(form.elements['pengalaman'].getAttribute('maxlength')) || 500;

  var OK = {
    nama: 'Nama sudah sesuai.',
    email: 'Format email benar.',
    whatsapp: 'Nomor WhatsApp valid.',
    usia: 'Usia sesuai ketentuan.',
    kota: 'Kota sudah terisi.',
    divisi: 'Divisi sudah dipilih.',
    alasan: 'Alasan sudah cukup lengkap.',
    pengalaman: 'Pengalaman tercatat.',
    ketersediaan: 'Ketersediaan sudah dipilih.'
  };

  var touched = {};
  var submitting = false;

  function raw(name) {
    if (name === 'ketersediaan') {
      return $$('input[name="ketersediaan"]:checked', form).map(function (c) { return c.value; });
    }
    var el = form.elements[name];
    if (name === 'usia' && el.validity && el.validity.badInput) return 'NaN';
    return String(el.value || '').trim();
  }

  var V = {
    nama: function (v) {
      if (!v) return 'Nama lengkap wajib diisi.';
      if (v.length < 3) return 'Nama terlalu pendek. Tulis minimal 3 karakter.';
      if (!RE_NAME.test(v)) return 'Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau tanda hubung.';
      return '';
    },
    email: function (v) {
      if (!v) return 'Email wajib diisi.';
      if (!RE_EMAIL.test(v)) return 'Format email tidak valid. Contoh yang benar: nama@email.com.';
      return '';
    },
    whatsapp: function (v) {
      var n = v.replace(/[\s-]/g, '');
      if (!n) return 'Nomor WhatsApp wajib diisi.';
      if (!RE_WA.test(n)) return 'Nomor WhatsApp tidak valid. Gunakan format 08xxxxxxxxxx atau +628xxxxxxxxxx (10–13 digit).';
      return '';
    },
    usia: function (v) {
      if (v === '') return 'Usia wajib diisi.';
      var n = Number(v);
      if (!isFinite(n) || Math.floor(n) !== n) return 'Usia harus berupa angka bulat, misalnya 21.';
      if (n < AGE_MIN) return 'Usia minimal ' + AGE_MIN + ' tahun untuk menjadi relawan.';
      if (n > AGE_MAX) return 'Usia maksimal ' + AGE_MAX + ' tahun.';
      return '';
    },
    kota: function (v) {
      if (!v) return 'Kota domisili wajib diisi.';
      if (v.length < 2) return 'Nama kota terlalu pendek.';
      if (!RE_NAME.test(v)) return 'Nama kota hanya boleh berisi huruf dan spasi.';
      return '';
    },
    divisi: function (v) {
      if (!v) return 'Divisi belum dipilih. Pilih satu divisi yang paling kamu minati.';
      return '';
    },
    alasan: function (v) {
      if (!v) return 'Alasan bergabung wajib diisi.';
      if (v.length < REASON_MIN) return 'Alasan terlalu pendek (' + v.length + '/' + REASON_MIN + ' karakter). Ceritakan sedikit lebih lengkap.';
      if (v.length > REASON_MAX) return 'Alasan terlalu panjang. Maksimal ' + REASON_MAX + ' karakter.';
      return '';
    },
    pengalaman: function (v) {
      if (v.length > EXP_MAX) return 'Pengalaman terlalu panjang. Maksimal ' + EXP_MAX + ' karakter.';
      return '';
    },
    ketersediaan: function (arr) {
      if (!arr.length) return 'Ketersediaan belum dipilih. Centang minimal satu waktu yang cocok untukmu.';
      return '';
    }
  };

  function hasValue(name) {
    var v = raw(name);
    return Array.isArray(v) ? v.length > 0 : v !== '';
  }

  function wrapper(name) { return form.querySelector('[data-field="' + name + '"]'); }

  function setState(name, message) {
    var wrap = wrapper(name);
    var box = $('#msg-' + name);
    var controls = $$('[name="' + name + '"]', form);

    wrap.classList.remove('is-valid', 'is-invalid');
    if (message) {
      wrap.classList.add('is-invalid');
      box.textContent = message;
    } else if (hasValue(name)) {
      wrap.classList.add('is-valid');
      box.textContent = OK[name];
    } else {
      box.textContent = '';
    }
    controls.forEach(function (c) {
      if (message) c.setAttribute('aria-invalid', 'true');
      else c.removeAttribute('aria-invalid');
    });
  }

  function validateField(name) {
    var message = V[name](raw(name));
    setState(name, message);
    return message;
  }

  function focusField(name) {
    var el = (name === 'ketersediaan') ? $('input[name="ketersediaan"]', form) : form.elements[name];
    if (el) {
      el.focus();
      if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function updateCounter() {
    var len = form.elements['alasan'].value.length;
    $('#count-alasan').textContent = len + ' / ' + REASON_MAX + (len < REASON_MIN ? ' (minimal ' + REASON_MIN + ')' : '');
  }

  // Event per field
  NAMES.forEach(function (name) {
    var controls = $$('[name="' + name + '"]', form);
    controls.forEach(function (c) {
      var isChoice = (c.tagName === 'SELECT' || c.type === 'checkbox');
      c.addEventListener(isChoice ? 'change' : 'input', function () {
        if (name === 'whatsapp') c.value = c.value.replace(/[^\d+\s-]/g, '');
        if (name === 'alasan') updateCounter();
        if (isChoice) touched[name] = true;
        if (touched[name]) validateField(name);
      });
      if (!isChoice) {
        c.addEventListener('blur', function () {
          touched[name] = true;
          validateField(name);
        });
      }
    });
  });

  // Ringkasan error di atas form
  function showSummary(message) {
    alertBox.textContent = message;
    alertBox.classList.add('is-visible');
  }
  function hideSummary() {
    alertBox.classList.remove('is-visible');
    alertBox.textContent = '';
  }

  function setLoading(on) {
    submitting = on;
    btnSubmit.classList.toggle('is-loading', on);
    btnSubmit.disabled = on;
    $('.btn-label', btnSubmit).textContent = on ? 'Mengirim...' : 'Kirim Pendaftaran';
    form.setAttribute('aria-busy', String(on));
  }

  function collect() {
    return {
      nama: raw('nama'),
      email: raw('email'),
      whatsapp: raw('whatsapp'),
      usia: raw('usia'),
      kota: raw('kota'),
      divisi: raw('divisi'),
      alasan: raw('alasan'),
      pengalaman: raw('pengalaman'),
      ketersediaan: raw('ketersediaan'),
      website: String(form.elements['website'].value || '')
    };
  }

  function resetForm() {
    form.reset();
    touched = {};
    NAMES.forEach(function (n) { setState(n, ''); });
    updateCounter();
    hideSummary();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;

    var firstInvalid = null;
    var count = 0;
    NAMES.forEach(function (name) {
      touched[name] = true;
      if (validateField(name)) {
        count++;
        if (!firstInvalid) firstInvalid = name;
      }
    });

    if (count > 0) {
      showSummary('Formulir belum lengkap: ' + count + ' kolom perlu diperbaiki. Lihat pesan merah di bawah setiap kolom.');
      toast('error', 'Periksa kembali ' + count + ' kolom yang ditandai.', 'Ada yang belum pas');
      focusField(firstInvalid);
      return;
    }

    hideSummary();
    setLoading(true);

    if (!window.google || !google.script || !google.script.run) {
      setLoading(false);
      showSummary('Server belum dikonfigurasi. Periksa API_URL di js/config.js.');
      toast('error', 'Koneksi ke server tidak tersedia.', 'Tidak terhubung');
      return;
    }

    google.script.run
      .withSuccessHandler(function (res) {
        setLoading(false);
        if (res && res.ok) {
          $('#reg-id').textContent = res.id;
          $('#form-wrap').hidden = true;
          $('#success-panel').hidden = false;
          toast('success', 'Datamu sudah tersimpan dengan nomor ' + res.id + '. Tim kami akan menghubungimu.', 'Berhasil mendaftar!');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          $('#success-title').focus();
          return;
        }
        // Validasi server gagal: tampilkan di dekat field terkait
        var first = null;
        if (res && res.errors) {
          Object.keys(res.errors).forEach(function (name) {
            if (V[name]) {
              touched[name] = true;
              setState(name, res.errors[name]);
              if (!first) first = name;
            }
          });
        }
        showSummary((res && res.message) || 'Pendaftaran gagal dikirim. Silakan coba lagi.');
        toast('error', (res && res.message) || 'Pendaftaran gagal dikirim.', 'Belum bisa dikirim');
        if (first) focusField(first);
      })
      .withFailureHandler(function (err) {
        setLoading(false);
        var msg = 'Gagal terhubung ke server. Periksa koneksi internetmu lalu coba lagi.';
        showSummary(msg);
        toast('error', msg, 'Tidak terhubung');
        if (window.console) console.error(err);
      })
      .submitRegistration(collect());
  });

  $('#btn-again').addEventListener('click', function () {
    resetForm();
    $('#success-panel').hidden = true;
    $('#form-wrap').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* =====================================================
     4. LOGIN ADMIN (popup dari navbar)
     ===================================================== */
  var loginModal = $('#login-modal');
  var loginForm = $('#login-form');
  var loginBtn = $('#btn-login');
  var loginOpener = $('#btn-open-login');
  var TOKEN_KEY = 'vh_admin_token';

  function setLoginMsg(msg) {
    $('#login-field').classList.toggle('is-invalid', !!msg);
    var pw = $('#password');
    if (msg) pw.setAttribute('aria-invalid', 'true'); else pw.removeAttribute('aria-invalid');
    $('#login-msg').textContent = msg || '';
  }
  function setLoginLoading(on) {
    loginBtn.classList.toggle('is-loading', on);
    loginBtn.disabled = on;
    $('.btn-label', loginBtn).textContent = on ? 'Memeriksa...' : 'Masuk';
  }
  function openLogin() {
    setMenu(false);
    setLoginMsg('');
    setLoginLoading(false);
    VH.openModal(loginModal, { focus: '#password', onClose: function () {
      $('#password').value = '';
      if (location.hash === '#masuk') history.replaceState(null, '', location.pathname + location.search);
    } });
  }
  function closeLogin() { VH.closeModal(loginModal); }

  loginOpener.addEventListener('click', openLogin);
  $('#login-close').addEventListener('click', closeLogin);

  // Pesan singkat setelah pindah halaman (mis. habis keluar dari admin)
  var flash = VH.flash.take();
  if (flash === 'logout') toast('info', 'Kamu sudah keluar dari dashboard admin. Sampai jumpa!', 'Sampai jumpa', { sound: false });
  if (flash === 'expired') toast('info', 'Sesi admin berakhir atau belum masuk. Silakan masuk kembali.', 'Sesi berakhir', { sound: false });
  if (location.hash === '#masuk') openLogin();   // dari admin.html saat sesi habis

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var pw = $('#password').value;
    if (!pw) { setLoginMsg('Password wajib diisi.'); $('#password').focus(); return; }
    if (!window.google || !google.script || !google.script.run) {
      setLoginMsg('Server belum dikonfigurasi. Periksa API_URL di js/config.js.');
      return;
    }
    setLoginMsg('');
    setLoginLoading(true);
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res || !res.ok) {
          setLoginLoading(false); setLoginMsg((res && res.message) || 'Gagal masuk.'); $('#password').focus();
          toast('error', (res && res.message) || 'Gagal masuk.', 'Belum bisa masuk');
          return;
        }
        try { sessionStorage.setItem(TOKEN_KEY, res.token); } catch (err) {}
        VH.flash.set('welcome');
        window.location.href = 'admin.html';
      })
      .withFailureHandler(function (err) {
        setLoginLoading(false);
        setLoginMsg((err && err.message) ? err.message : 'Tidak dapat terhubung ke server. Coba lagi.');
        if (window.console) console.error(err);
      })
      .adminLogin(pw);
  });

  updateCounter();
})();
