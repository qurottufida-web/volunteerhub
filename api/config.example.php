<?php
/**
 * Salin file ini menjadi config.php lalu ubah passwordnya.
 * config.php TIDAK ikut ke GitHub (lihat .gitignore).
 */
return [
    // Password untuk masuk dashboard admin. WAJIB diganti dengan yang kuat.
    'admin_password' => 'relawan2026',

    'timezone'       => 'Asia/Jakarta',
    'token_ttl'      => 7200,   // sesi admin 2 jam (detik)
    'max_login_fail' => 5,      // gagal login sebelum dikunci
    'lock_seconds'   => 600,    // lama dikunci (10 menit)
];
