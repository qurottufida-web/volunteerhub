/**
 * VOLUNTEERHUB — js/admin.js
 * Dashboard admin dengan DUA TAMPILAN NYATA:
 *   #ringkasan  → statistik, grafik, pendaftar terbaru
 *   #data       → tabel, pencarian, filter, ubah status, hapus
 * Menu memakai hash URL (#ringkasan / #data) sehingga tombol Kembali browser dan tautan langsung berfungsi.
 * Panggilan backend tetap sama seperti sebelumnya (getAdminData, updateStatus, deleteRegistration, adminLogout).
 */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var TOKEN_KEY = 'vh_admin_token';
  var token = null;
  var rows = [];
  var divisions = [];
  var firstLoadDone = false;
  var reduced = function () { return VH.reduced && VH.reduced(); };

  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function toast(type, msg, title, opts) {
    var o = opts || {};
    if (title) o.title = title;
    VH.toast(type, msg, o);
  }

  function errMsg(err) { return (err && err.message) ? err.message.replace(/^Exception:\s*/, '') : String(err); }

  function onFail(err) {
    var m = errMsg(err);
    if (/Sesi/i.test(m)) { showLogin(); return; }
    toast('error', m, 'Terjadi kendala');
  }

  /* =====================================================
     SESI (login dilakukan lewat popup di navbar index.html)
     ===================================================== */
  function toHome() { window.location.replace('index.html#masuk'); }

  function showLogin() {
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
    token = null;
    VH.flash.set('expired');
    toHome();
  }

  $('#btn-logout').addEventListener('click', function () {
    var t = token;
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
    token = null;
    VH.flash.set('logout');
    var out = function () { window.location.replace('index.html'); };
    if (window.google && google.script && google.script.run) {
      google.script.run.withSuccessHandler(out).withFailureHandler(out).adminLogout(t);
    } else { out(); }
  });

  /* =====================================================
     NAVIGASI ANTAR TAMPILAN (inti perbaikan menu admin)
     ===================================================== */
  var VIEWS = { ringkasan: $('#view-ringkasan'), data: $('#view-data') };
  var TITLES = { ringkasan: 'Ringkasan', data: 'Data Pendaftar' };
  var currentView = null;
  var swapTimer = null;
  var routeBar = $('#route-bar');

  function runRouteBar() {
    if (!routeBar || reduced()) return;
    routeBar.classList.remove('is-running'); void routeBar.offsetWidth; routeBar.classList.add('is-running');
  }

  function hashView() {
    var name = (location.hash || '').replace('#', '');
    return VIEWS[name] ? name : null;
  }

  function show(name, byUser) {
    if (name === currentView) return;
    var next = VIEWS[name];
    var prev = currentView ? VIEWS[currentView] : null;
    clearTimeout(swapTimer);
    closeDrawer(false);
    if (byUser) runRouteBar();

    function swap() {
      Object.keys(VIEWS).forEach(function (k) {
        VIEWS[k].hidden = (k !== name);
        VIEWS[k].classList.remove('view-leave');
      });
      next.classList.remove('view-enter');
      if (!reduced()) { void next.offsetWidth; next.classList.add('view-enter'); }
      currentView = name;
      $$('.side-nav a[data-view]').forEach(function (a) {
        if (a.getAttribute('data-view') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      document.title = 'VolunteerHub — Admin · ' + TITLES[name];
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (byUser) { var hd = $('h1', next); if (hd) hd.focus({ preventScroll: true }); }
      if (name === 'ringkasan') animateSummary();
      if (name === 'data') renderTable(true);
    }

    if (prev && !reduced()) {
      prev.classList.add('view-leave');
      swapTimer = setTimeout(swap, 160);
    } else {
      swap();
    }
  }

  window.addEventListener('hashchange', function () { show(hashView() || 'ringkasan', true); });

  // Kartu statistik membuka Data Pendaftar dengan filter status yang sesuai
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-filter-status]') : null;
    if (!a) return;
    $('#f-status').value = a.getAttribute('data-filter-status') || '';
    $('#f-search').value = '';
    $('#f-division').value = '';
    updateResetButton();
  });

  /* =====================================================
     MENU GESER DI HP (drawer)
     ===================================================== */
  var sidebar = $('#sidebar');
  var scrim = $('#scrim');
  var btnMenu = $('#btn-menu');
  var drawerOpen = false;
  var mqMobile = window.matchMedia('(max-width: 900px)');

  function openDrawer() {
    if (drawerOpen) return;
    drawerOpen = true;
    sidebar.classList.add('is-open');
    scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add('is-open');
    btnMenu.setAttribute('aria-expanded', 'true');
    btnMenu.setAttribute('aria-label', 'Tutup menu admin');
    document.body.classList.add('modal-open');
    setTimeout(function () { var f = $('.side-nav a[aria-current="page"]') || $('.side-nav a'); if (f) f.focus(); }, 60);
  }
  function closeDrawer(returnFocus) {
    if (!drawerOpen) return;
    drawerOpen = false;
    sidebar.classList.remove('is-open');
    scrim.classList.remove('is-open');
    setTimeout(function () { if (!drawerOpen) scrim.hidden = true; }, reduced() ? 0 : 260);
    btnMenu.setAttribute('aria-expanded', 'false');
    btnMenu.setAttribute('aria-label', 'Buka menu admin');
    document.body.classList.remove('modal-open');
    if (returnFocus !== false) btnMenu.focus();
  }
  btnMenu.addEventListener('click', function () { drawerOpen ? closeDrawer() : openDrawer(); });
  $('#btn-menu-close').addEventListener('click', function () { closeDrawer(); });
  scrim.addEventListener('click', function () { closeDrawer(); });
  $$('.side-nav a, .side-logout').forEach(function (a) { a.addEventListener('click', function () { if (drawerOpen) closeDrawer(false); }); });
  document.addEventListener('keydown', function (e) {
    if (!drawerOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
    if (e.key === 'Tab') {
      var f = $$('a[href],button:not([disabled])', sidebar).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!sidebar.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });
  var onMq = function () { if (!mqMobile.matches && drawerOpen) closeDrawer(false); };
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMq); else if (mqMobile.addListener) mqMobile.addListener(onMq);

  /* =====================================================
     DATA
     ===================================================== */
  var btnRefresh = $('#btn-refresh');

  function showSkeleton() {
    ['#st-total', '#st-menunggu', '#st-diterima', '#st-ditolak'].forEach(function (id) { $(id).classList.add('skeleton'); });
    var tb = $('#tbody'); tb.textContent = '';
    for (var i = 0; i < 5; i++) {
      var tr = h('tr', 'table-skeleton');
      for (var j = 0; j < 7; j++) { var td = h('td'); td.appendChild(h('span', 'skeleton')); tr.appendChild(td); }
      tb.appendChild(tr);
    }
    $('#table-empty').hidden = true;
  }

  function load(byUser) {
    btnRefresh.disabled = true;
    btnRefresh.classList.add('is-busy');
    $('#last-update').textContent = 'Memuat data...';
    if (!firstLoadDone) showSkeleton();
    google.script.run
      .withSuccessHandler(function (res) {
        btnRefresh.disabled = false; btnRefresh.classList.remove('is-busy');
        rows = res.rows || [];
        divisions = res.divisions || [];
        var wasFirst = !firstLoadDone;
        firstLoadDone = true;
        fillDivisionFilter();
        renderAll();
        $('#last-update').textContent = 'Diperbarui ' + new Date().toLocaleTimeString('id-ID');
        if (currentView === 'ringkasan') animateSummary();
        // Notifikasi: suara hanya untuk aksi pengguna, bukan saat halaman baru dibuka
        if (rows.length === 0) toast('info', 'Belum ada pendaftar. Data akan muncul setelah ada yang mengisi formulir.', 'Belum ada data', { sound: !!byUser });
        else if (byUser) toast('success', 'Data pendaftar sudah yang terbaru (' + rows.length + ' pendaftar).', 'Data diperbarui');
        if (wasFirst && VH.flash) {
          // pesan sambutan setelah login (tanpa suara)
          try { if (sessionStorage.getItem('vh_flash') === 'welcome') { sessionStorage.removeItem('vh_flash'); toast('success', 'Selamat datang di dashboard admin VolunteerHub.', 'Berhasil masuk', { sound: false }); } } catch (e) {}
        }
      })
      .withFailureHandler(function (err) {
        btnRefresh.disabled = false; btnRefresh.classList.remove('is-busy');
        $('#last-update').textContent = 'Gagal memuat.';
        if (!firstLoadDone) { $('#tbody').textContent = ''; }
        $$('.skeleton').forEach(function (n) { n.classList.remove('skeleton'); });
        onFail(err);
      })
      .getAdminData(token);
  }
  btnRefresh.addEventListener('click', function () { load(true); });

  function fillDivisionFilter() {
    var sel = $('#f-division');
    if (sel.options.length > 1) return;
    divisions.forEach(function (d) {
      var o = document.createElement('option');
      o.value = d; o.textContent = d;
      sel.appendChild(o);
    });
  }

  /* =====================================================
     RENDER
     ===================================================== */
  var summary = { total: 0, c: { Menunggu: 0, Diterima: 0, Ditolak: 0 }, byDiv: {}, max: 1 };

  function renderAll() { renderStats(); renderRecent(); renderTable(false); }

  function renderStats() {
    var c = { Menunggu: 0, Diterima: 0, Ditolak: 0 };
    var byDiv = {};
    divisions.forEach(function (d) { byDiv[d] = 0; });
    rows.forEach(function (r) {
      if (c[r.status] != null) c[r.status]++;
      if (byDiv[r.divisi] != null) byDiv[r.divisi]++;
    });
    var total = rows.length;
    summary = { total: total, c: c, byDiv: byDiv, max: Math.max.apply(null, divisions.map(function (d) { return byDiv[d]; }).concat([1])) };

    // Nilai akhir langsung ditulis (aman tanpa animasi); animateSummary() memutar ulang efeknya
    $('#st-total').textContent = total;
    $('#st-menunggu').textContent = c.Menunggu;
    $('#st-diterima').textContent = c.Diterima;
    $('#st-ditolak').textContent = c.Ditolak;
    ['#st-total', '#st-menunggu', '#st-diterima', '#st-ditolak'].forEach(function (id) { $(id).classList.remove('skeleton'); });
    $('#lg-menunggu').textContent = c.Menunggu;
    $('#lg-diterima').textContent = c.Diterima;
    $('#lg-ditolak').textContent = c.Ditolak;
    $('#donut-total').textContent = total;

    var donut = $('#donut');
    donut.setAttribute('aria-label', 'Diagram status pendaftar: ' + c.Menunggu + ' menunggu, ' + c.Diterima + ' diterima, ' + c.Ditolak + ' ditolak dari ' + total + ' pendaftar');
    if (total === 0) {
      donut.style.background = '#E9E1DC';
    } else {
      var a = c.Menunggu / total * 100;
      var b = a + c.Diterima / total * 100;
      donut.style.background = 'conic-gradient(#B99A68 0 ' + a + '%, #2F7A55 ' + a + '% ' + b + '%, #B3261E ' + b + '% 100%)';
    }

    var bars = $('#bars');
    bars.textContent = '';
    divisions.forEach(function (d) {
      var row = h('div', 'bar-row');
      row.appendChild(h('span', '', d));
      var track = h('div', 'bar-track');
      var fill = h('div', 'bar-fill');
      fill.setAttribute('data-w', String(byDiv[d] / summary.max * 100));
      fill.style.width = (byDiv[d] / summary.max * 100) + '%';
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(h('span', 'bar-val', String(byDiv[d])));
      bars.appendChild(row);
    });

    // Lencana jumlah "menunggu" di menu + panel peringatan
    var badge = $('#nav-badge');
    badge.hidden = c.Menunggu === 0;
    badge.textContent = String(c.Menunggu);
    badge.setAttribute('aria-label', c.Menunggu + ' menunggu tinjauan');
    var callout = $('#review-callout');
    callout.hidden = c.Menunggu === 0;
    $('#review-text').textContent = c.Menunggu + ' pendaftar menunggu tinjauan kamu.';
  }

  /** Memutar efek angka naik, batang tumbuh, dan donat. Hanya dipanggil saat Ringkasan terlihat. */
  function animateSummary() {
    if (!firstLoadDone) return;
    VH.countTo($('#st-total'), summary.total);
    VH.countTo($('#st-menunggu'), summary.c.Menunggu);
    VH.countTo($('#st-diterima'), summary.c.Diterima);
    VH.countTo($('#st-ditolak'), summary.c.Ditolak);
    if (reduced()) return;
    var fills = $$('.bar-fill');
    fills.forEach(function (f) { f.style.transition = 'none'; f.style.width = '0%'; });
    var donut = $('#donut');
    donut.classList.add('is-pre');
    void donut.offsetWidth;
    requestAnimationFrame(function () {
      fills.forEach(function (f) { f.style.transition = ''; f.style.width = f.getAttribute('data-w') + '%'; });
      donut.classList.remove('is-pre');
    });
  }

  function statusClass(s) { return 'st-' + String(s).toLowerCase(); }
  function waDisplay(wa) { return /^62/.test(wa) ? '+' + wa : wa; }

  function renderRecent() {
    var list = $('#recent-list');
    list.textContent = '';
    var latest = rows.slice(0, 5);
    latest.forEach(function (r, i) {
      var li = h('li');
      li.style.setProperty('--i', String(i));
      li.appendChild(h('span', 'avatar', (r.nama || '?').trim().charAt(0).toUpperCase()));
      var main = h('div', 'recent-main');
      main.appendChild(h('strong', '', r.nama));
      main.appendChild(h('span', '', r.divisi + ' \u00B7 ' + r.waktu));
      li.appendChild(main);
      li.appendChild(h('span', 'chip ' + statusClass(r.status), r.status));
      list.appendChild(li);
    });
    $('#recent-empty').hidden = rows.length > 0;
    list.hidden = rows.length === 0;
  }

  function filtered() {
    var q = $('#f-search').value.trim().toLowerCase();
    var d = $('#f-division').value;
    var s = $('#f-status').value;
    return rows.filter(function (r) {
      if (d && r.divisi !== d) return false;
      if (s && r.status !== s) return false;
      if (q) {
        var hay = (r.id + ' ' + r.nama + ' ' + r.email + ' ' + r.kota + ' ' + r.wa).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function td(label, node) {
    var cell = h('td');
    cell.setAttribute('data-label', label);
    if (typeof node === 'string') cell.textContent = node; else if (node) cell.appendChild(node);
    return cell;
  }

  function renderTable(animate) {
    if (!firstLoadDone) return;
    var list = filtered();
    var tbody = $('#tbody');
    tbody.textContent = '';
    tbody.classList.toggle('is-static', !animate);

    list.forEach(function (r, i) {
      var tr = document.createElement('tr');
      tr.style.setProperty('--i', String(Math.min(i, 12)));

      tr.appendChild(td('ID', r.id));

      var nm = h('div');
      nm.appendChild(h('span', 'cell-strong', r.nama));
      nm.appendChild(h('span', 'cell-sub', r.kota + ' \u00B7 ' + r.usia + ' th'));
      tr.appendChild(td('Nama', nm));

      var ct = h('div', 'contact-cell');
      ct.appendChild(h('span', '', r.email));
      var wa = h('a', 'cell-sub', waDisplay(r.wa));
      wa.href = 'https://wa.me/' + encodeURIComponent(r.wa);
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.setAttribute('aria-label', 'Chat WhatsApp ' + r.nama + ' di ' + waDisplay(r.wa) + ' (tab baru)');
      ct.appendChild(wa);
      tr.appendChild(td('Kontak', ct));

      tr.appendChild(td('Divisi', r.divisi));
      tr.appendChild(td('Waktu daftar', r.waktu));

      var sel = h('select', 'status-select ' + statusClass(r.status));
      sel.setAttribute('aria-label', 'Status ' + r.nama);
      ['Menunggu', 'Diterima', 'Ditolak'].forEach(function (s) {
        var o = document.createElement('option');
        o.value = s; o.textContent = s;
        if (s === r.status) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () { changeStatus(r, sel); });
      tr.appendChild(td('Status', sel));

      var wrap = h('div', 'cell-actions');
      var bd = h('button', 'btn-text', 'Detail'); bd.type = 'button';
      bd.setAttribute('aria-label', 'Lihat detail ' + r.nama);
      bd.addEventListener('click', function () { openDetail(r); });
      var bx = h('button', 'btn-text danger', 'Hapus'); bx.type = 'button';
      bx.setAttribute('aria-label', 'Hapus data ' + r.nama);
      bx.addEventListener('click', function () { confirmDelete(r); });
      wrap.appendChild(bd); wrap.appendChild(bx);
      tr.appendChild(td('Aksi', wrap));

      tbody.appendChild(tr);
    });

    var none = list.length === 0;
    $('#table-wrap').hidden = none;
    var empty = $('#table-empty');
    empty.hidden = !none;
    if (none) {
      if (rows.length === 0) {
        $('#empty-title').textContent = 'Belum ada pendaftar';
        $('#empty-text').textContent = 'Data akan muncul di sini setelah ada yang mengisi formulir pendaftaran.';
      } else {
        $('#empty-title').textContent = 'Tidak ada data yang cocok';
        $('#empty-text').textContent = 'Coba kata kunci lain, atau tekan Reset filter.';
      }
    }
    $('#table-count').textContent = 'Menampilkan ' + list.length + ' dari ' + rows.length + ' pendaftar.';
    updateResetButton();
  }

  function updateResetButton() {
    var active = $('#f-search').value.trim() !== '' || $('#f-division').value !== '' || $('#f-status').value !== '';
    $('#btn-reset').hidden = !active;
  }

  ['#f-search', '#f-division', '#f-status'].forEach(function (id) {
    $(id).addEventListener(id === '#f-search' ? 'input' : 'change', function () { renderTable(false); });
  });
  $('#btn-reset').addEventListener('click', function () {
    $('#f-search').value = ''; $('#f-division').value = ''; $('#f-status').value = '';
    renderTable(false);
    $('#f-search').focus();
    toast('info', 'Filter dikembalikan seperti semula.', 'Filter direset', { duration: 2800 });
  });

  /* =====================================================
     AKSI
     ===================================================== */
  function changeStatus(row, sel) {
    var next = sel.value;
    var prev = row.status;
    sel.disabled = true;
    google.script.run
      .withSuccessHandler(function () {
        row.status = next;
        sel.className = 'status-select ' + statusClass(next);
        sel.disabled = false;
        renderStats(); renderRecent();
        toast('success', 'Status ' + row.nama + ' diubah menjadi ' + next + '.', 'Data berhasil disimpan');
      })
      .withFailureHandler(function (err) {
        sel.value = prev;
        sel.disabled = false;
        onFail(err);
      })
      .updateStatus(token, row.id, next);
  }

  function deleteRow(row) {
    google.script.run
      .withSuccessHandler(function () {
        rows = rows.filter(function (r) { return r.id !== row.id; });
        VH.closeModal(modal);
        renderAll();
        toast('success', 'Data ' + row.nama + ' sudah dihapus.', 'Berhasil dihapus');
        if (rows.length === 0) toast('info', 'Sekarang belum ada pendaftar tersisa.', 'Belum ada data', { sound: false });
      })
      .withFailureHandler(function (err) { VH.closeModal(modal); onFail(err); })
      .deleteRegistration(token, row.id);
  }

  /* =====================================================
     MODAL
     ===================================================== */
  var modal = $('#modal');

  function openModal(title, bodyNode, buttons, focusSel) {
    $('#modal-title').textContent = title;
    var body = $('#modal-body'); body.textContent = ''; body.appendChild(bodyNode);
    var foot = $('#modal-foot'); foot.textContent = '';
    buttons.forEach(function (b) { foot.appendChild(b); });
    VH.openModal(modal, { focus: focusSel || '#modal-close' });
  }
  $('#modal-close').addEventListener('click', function () { VH.closeModal(modal); });

  function openDetail(r) {
    var dl = h('dl', 'detail-list');
    [
      ['ID', r.id], ['Nama', r.nama], ['Email', r.email], ['WhatsApp', waDisplay(r.wa)],
      ['Usia', r.usia + ' tahun'], ['Kota', r.kota], ['Divisi', r.divisi],
      ['Ketersediaan', r.ketersediaan], ['Alasan bergabung', r.alasan],
      ['Pengalaman organisasi', r.pengalaman || '-'], ['Waktu daftar', r.waktu], ['Status', r.status]
    ].forEach(function (p) {
      var wrap = document.createElement('div');
      wrap.appendChild(h('dt', '', p[0]));
      wrap.appendChild(h('dd', '', p[1]));
      dl.appendChild(wrap);
    });
    var close = h('button', 'btn btn-outline btn-sm', 'Tutup'); close.type = 'button';
    close.addEventListener('click', function () { VH.closeModal(modal); });
    openModal('Detail Pendaftar', dl, [close]);
  }

  function confirmDelete(r) {
    var p = h('p', '', 'Data "' + r.nama + '" (' + r.id + ') akan dihapus permanen dari penyimpanan pendaftar. Tindakan ini tidak dapat dibatalkan.');
    var cancel = h('button', 'btn btn-outline btn-sm', 'Batal'); cancel.type = 'button';
    cancel.addEventListener('click', function () { VH.closeModal(modal); });
    var ok = h('button', 'btn btn-danger btn-sm', 'Ya, hapus'); ok.type = 'button';
    ok.addEventListener('click', function () { ok.disabled = true; ok.textContent = 'Menghapus...'; deleteRow(r); });
    openModal('Hapus pendaftar?', p, [cancel, ok], '.modal-foot .btn');   // fokus awal ke "Batal" (aksi aman)
  }

  /* =====================================================
     MULAI: butuh token dari login di navbar
     ===================================================== */
  try { token = sessionStorage.getItem(TOKEN_KEY); } catch (e) { token = null; }
  if (!token) { VH.flash.set('expired'); toHome(); return; }

  $('#app-view').hidden = false;
  var startView = hashView();
  if (!startView && location.hash && location.hash !== '#') { try { history.replaceState(null, '', '#ringkasan'); } catch (e) {} }
  show(startView || 'ringkasan', false);
  load(false);
})();
