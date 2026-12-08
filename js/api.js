/**
 * Penghubung frontend ke backend (api/index.php) lewat fetch().
 * Menyediakan objek google.script.run versi ringan agar script.js dan admin.js
 * (withSuccessHandler / withFailureHandler / namaFungsi) tetap dipakai apa adanya.
 * Setiap permintaan PASTI berakhir: berhasil, atau gagal dengan pesan yang jelas (batas 25 detik).
 */
(function () {
  'use strict';
  var cfg = window.VH_CONFIG || {};
  if (!cfg.API_URL || (window.google && window.google.script && window.google.script.run)) return;

  var TIMEOUT_MS = 25000;

  function call(fn, args) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);

    return fetch(cfg.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args }),
      redirect: 'follow',
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.text();
    }).then(function (txt) {
      var j;
      try { j = JSON.parse(txt); } catch (e) {
        throw new Error('Server tidak membalas JSON. Pastikan Apache dan PHP di XAMPP menyala dan alamat memakai http://localhost/...');
      }
      if (!j || !j.success) throw new Error((j && j.message) || 'Respons server tidak valid.');
      return j.data;
    }).catch(function (e) {
      if (e && e.name === 'AbortError') throw new Error('Server tidak menjawab dalam 25 detik. Coba lagi.');
      if (e instanceof TypeError) {
        if (location.protocol === 'file:') {
          throw new Error('Halaman dibuka dari file:// sehingga backend PHP tidak bisa dipanggil. Buka lewat http://localhost/NamaFolder/index.html (XAMPP, Apache menyala).');
        }
        throw new Error('Gagal terhubung ke server. Pastikan Apache di XAMPP menyala dan alamat memakai http://localhost/...');
      }
      throw e;
    }).then(function (d) { clearTimeout(timer); return d; },
            function (e) { clearTimeout(timer); throw e; });
  }

  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (_, name) {
        if (name === 'withSuccessHandler') return function (f) { return runner(f, fail); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () {
          var args = Array.prototype.slice.call(arguments);
          call(String(name), args).then(function (d) { if (ok) ok(d); }, function (e) { if (fail) fail(e); });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = { run: runner(null, null) };
})();
