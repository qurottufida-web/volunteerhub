<?php
/**
 * VOLUNTEERHUB — api/index.php
 * Backend PHP (pengganti Google Apps Script). Frontend memanggil lewat js/api.js:
 *   POST  api/index.php   body JSON: { "fn": "namaFungsi", "args": [...] }
 *   Balasan: { "success": true, "data": ... } atau { "success": false, "message": "..." }
 * Data disimpan di folder data/ (file .php berawalan penjaga agar tidak bisa dibuka lewat browser).
 */
declare(strict_types=1);

$CFG = require __DIR__ . '/config.php';
date_default_timezone_set($CFG['timezone'] ?? 'Asia/Jakarta');

const DIVISIONS    = ['Education', 'Environment', 'Health & Social', 'Media & Documentation', 'Event & Operations'];
const AVAILABILITY = ['Hari kerja (Senin-Jumat)', 'Akhir pekan (Sabtu-Minggu)', 'Malam hari (setelah pukul 18.00)', 'Fleksibel menyesuaikan kegiatan'];
const STATUSES     = ['Menunggu', 'Diterima', 'Ditolak'];
const AGE_MIN = 15; const AGE_MAX = 60;
const REASON_MIN = 30; const REASON_MAX = 500; const EXPERIENCE_MAX = 500;

const RE_NAME  = "/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]*$/u";
const RE_EMAIL = '/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/';
const RE_WA    = '/^(\+62|62|0)8[1-9][0-9]{7,10}$/';

/* ================= PENYIMPANAN (file + kunci) ================= */
const GUARD = "<?php http_response_code(403); exit; ?>\n";

function store_path(string $name): string { return __DIR__ . '/../data/' . $name . '.php'; }

/** Baca-ubah-tulis atomik dengan flock. $fn menerima array, mengembalikan [array baru, hasil]. */
function store_update(string $name, array $default, callable $fn) {
    $path = store_path($name);
    if (!is_dir(dirname($path))) mkdir(dirname($path), 0775, true);
    $fh = fopen($path, 'c+');
    if (!$fh) throw new RuntimeException('Penyimpanan tidak bisa dibuka. Periksa izin folder data/.');
    flock($fh, LOCK_EX);
    try {
        $raw = stream_get_contents($fh);
        $data = $default;
        if ($raw !== false && strlen($raw) > strlen(GUARD)) {
            $decoded = json_decode(substr($raw, strlen(GUARD)), true);
            if (is_array($decoded)) $data = $decoded;
        }
        [$new, $result] = $fn($data);
        if ($new !== null) {
            ftruncate($fh, 0); rewind($fh);
            fwrite($fh, GUARD . json_encode($new, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
            fflush($fh);
        }
        return $result;
    } finally {
        flock($fh, LOCK_UN); fclose($fh);
    }
}

function store_read(string $name, array $default): array {
    return store_update($name, $default, function ($d) { return [null, $d]; });
}

/* ================= PENDAFTARAN (publik) ================= */

function submitRegistration($data) {
    $data = is_array($data) ? $data : [];
    if (!empty($data['website'])) return ['ok' => true, 'id' => 'VH-000000'];   // honeypot

    $clean  = sanitize_registration($data);
    $errors = validate_registration($clean);
    if ($errors) return ['ok' => false, 'message' => 'Data belum valid. Periksa kolom yang ditandai.', 'errors' => $errors];

    return store_update('registrations', ['counter' => 0, 'rows' => []], function ($db) use ($clean) {
        foreach ($db['rows'] as $r) {
            if (mb_strtolower($r['email']) === $clean['email']) {
                return [null, ['ok' => false, 'message' => 'Email ini sudah terdaftar.',
                    'errors' => ['email' => 'Email ini sudah terdaftar sebagai relawan. Gunakan email lain.']]];
            }
        }
        $db['counter'] = (int)$db['counter'] + 1;
        $id = 'VH-' . str_pad((string)$db['counter'], 6, '0', STR_PAD_LEFT);
        $db['rows'][] = [
            'id' => $id, 'waktu' => date('d/m/Y H:i'), 'nama' => $clean['nama'], 'email' => $clean['email'],
            'wa' => normalize_wa($clean['whatsapp']), 'usia' => $clean['usia'], 'kota' => $clean['kota'],
            'divisi' => $clean['divisi'], 'alasan' => $clean['alasan'], 'pengalaman' => $clean['pengalaman'],
            'ketersediaan' => implode(', ', $clean['ketersediaan']), 'status' => 'Menunggu',
        ];
        return [$db, ['ok' => true, 'id' => $id]];
    });
}

function sanitize_registration(array $d): array {
    $single = fn($v, $max) => mb_substr(trim(preg_replace('/\s+/u', ' ', (string)($v ?? ''))), 0, $max);
    $multi  = fn($v, $max) => mb_substr(trim(str_replace("\r", '', (string)($v ?? ''))), 0, $max);
    $avail = [];
    foreach ((is_array($d['ketersediaan'] ?? null) ? $d['ketersediaan'] : []) as $a) {
        $a = (string)$a;
        if (!in_array($a, $avail, true)) $avail[] = $a;
    }
    return [
        'nama' => $single($d['nama'] ?? '', 120), 'email' => mb_strtolower($single($d['email'] ?? '', 254)),
        'whatsapp' => $single($d['whatsapp'] ?? '', 30), 'usia' => $single($d['usia'] ?? '', 5),
        'kota' => $single($d['kota'] ?? '', 100), 'divisi' => $single($d['divisi'] ?? '', 60),
        'alasan' => $multi($d['alasan'] ?? '', 1000), 'pengalaman' => $multi($d['pengalaman'] ?? '', 1000),
        'ketersediaan' => $avail,
    ];
}

function validate_registration(array $d): array {
    $e = [];
    $len = fn($s) => mb_strlen($s);

    if ($d['nama'] === '') $e['nama'] = 'Nama lengkap wajib diisi.';
    elseif ($len($d['nama']) < 3) $e['nama'] = 'Nama terlalu pendek. Tulis minimal 3 karakter.';
    elseif ($len($d['nama']) > 80) $e['nama'] = 'Nama terlalu panjang. Maksimal 80 karakter.';
    elseif (!preg_match(RE_NAME, $d['nama'])) $e['nama'] = 'Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau tanda hubung.';

    if ($d['email'] === '') $e['email'] = 'Email wajib diisi.';
    elseif (!preg_match(RE_EMAIL, $d['email'])) $e['email'] = 'Format email tidak valid. Contoh yang benar: nama@email.com.';

    $wa = preg_replace('/[\s-]/', '', $d['whatsapp']);
    if ($wa === '') $e['whatsapp'] = 'Nomor WhatsApp wajib diisi.';
    elseif (!preg_match(RE_WA, $wa)) $e['whatsapp'] = 'Nomor WhatsApp tidak valid. Gunakan format 08xxxxxxxxxx atau +628xxxxxxxxxx (10–13 digit).';

    if ($d['usia'] === '') $e['usia'] = 'Usia wajib diisi.';
    elseif (!preg_match('/^\d+$/', $d['usia'])) $e['usia'] = 'Usia harus berupa angka bulat, misalnya 21.';
    elseif ((int)$d['usia'] < AGE_MIN) $e['usia'] = 'Usia minimal ' . AGE_MIN . ' tahun untuk menjadi relawan.';
    elseif ((int)$d['usia'] > AGE_MAX) $e['usia'] = 'Usia maksimal ' . AGE_MAX . ' tahun.';

    if ($d['kota'] === '') $e['kota'] = 'Kota domisili wajib diisi.';
    elseif ($len($d['kota']) < 2) $e['kota'] = 'Nama kota terlalu pendek.';
    elseif (!preg_match(RE_NAME, $d['kota'])) $e['kota'] = 'Nama kota hanya boleh berisi huruf dan spasi.';

    if ($d['divisi'] === '') $e['divisi'] = 'Divisi belum dipilih. Pilih satu divisi yang paling kamu minati.';
    elseif (!in_array($d['divisi'], DIVISIONS, true)) $e['divisi'] = 'Divisi yang dipilih tidak dikenali.';

    if ($d['alasan'] === '') $e['alasan'] = 'Alasan bergabung wajib diisi.';
    elseif ($len($d['alasan']) < REASON_MIN) $e['alasan'] = 'Alasan terlalu pendek (' . $len($d['alasan']) . '/' . REASON_MIN . ' karakter). Ceritakan sedikit lebih lengkap.';
    elseif ($len($d['alasan']) > REASON_MAX) $e['alasan'] = 'Alasan terlalu panjang. Maksimal ' . REASON_MAX . ' karakter.';

    if ($len($d['pengalaman']) > EXPERIENCE_MAX) $e['pengalaman'] = 'Pengalaman terlalu panjang. Maksimal ' . EXPERIENCE_MAX . ' karakter.';

    if (!$d['ketersediaan']) $e['ketersediaan'] = 'Ketersediaan belum dipilih. Centang minimal satu waktu yang cocok untukmu.';
    else foreach ($d['ketersediaan'] as $a) {
        if (!in_array($a, AVAILABILITY, true)) { $e['ketersediaan'] = 'Pilihan ketersediaan tidak dikenali.'; break; }
    }
    return $e;
}

function normalize_wa(string $raw): string {
    $wa = ltrim(preg_replace('/[\s-]/', '', $raw), '+');
    if ($wa !== '' && $wa[0] === '0') $wa = '62' . substr($wa, 1);
    return $wa;
}

/* ================= ADMIN ================= */

function adminLogin($password) {
    global $CFG;
    $now = time();
    $max = (int)($CFG['max_login_fail'] ?? 5);
    $lockFor = (int)($CFG['lock_seconds'] ?? 600);
    $real = (string)($CFG['admin_password'] ?? '');
    if ($real === '') return ['ok' => false, 'message' => 'Password admin belum diatur di api/config.php.'];

    return store_update('security', ['fails' => 0, 'until' => 0, 'tokens' => []], function ($s) use ($password, $real, $max, $lockFor, $now, $CFG) {
        if (($s['until'] ?? 0) > $now) {
            return [null, ['ok' => false, 'message' => 'Terlalu banyak percobaan gagal. Coba lagi dalam 10 menit.']];
        }
        if (!hash_equals($real, (string)($password ?? ''))) {
            $s['fails'] = (int)$s['fails'] + 1;
            if ($s['fails'] >= $max) { $s['until'] = $now + $lockFor; $s['fails'] = 0; }
            return [$s, ['ok' => false, 'message' => 'Password salah.']];
        }
        $s['fails'] = 0; $s['until'] = 0;
        $s['tokens'] = array_filter($s['tokens'] ?? [], fn($exp) => $exp > $now);
        $token = bin2hex(random_bytes(32));
        $s['tokens'][hash('sha256', $token)] = $now + (int)($CFG['token_ttl'] ?? 7200);
        return [$s, ['ok' => true, 'token' => $token]];
    });
}

function adminLogout($token) {
    $h = hash('sha256', (string)$token);
    store_update('security', ['fails' => 0, 'until' => 0, 'tokens' => []], function ($s) use ($h) {
        unset($s['tokens'][$h]);
        return [$s, true];
    });
    return ['ok' => true];
}

function require_admin($token): void {
    $s = store_read('security', ['tokens' => []]);
    $exp = $s['tokens'][hash('sha256', (string)$token)] ?? 0;
    if (!$token || $exp < time()) throw new RuntimeException('Sesi berakhir. Silakan masuk kembali.');
}

function getAdminData($token) {
    require_admin($token);
    $db = store_read('registrations', ['counter' => 0, 'rows' => []]);
    return ['rows' => array_reverse($db['rows']), 'divisions' => DIVISIONS, 'statuses' => STATUSES];
}

function updateStatus($token, $id, $status) {
    require_admin($token);
    if (!in_array($status, STATUSES, true)) throw new RuntimeException('Status tidak valid.');
    return store_update('registrations', ['counter' => 0, 'rows' => []], function ($db) use ($id, $status) {
        foreach ($db['rows'] as &$r) {
            if ($r['id'] === (string)$id) { $r['status'] = $status; unset($r); return [$db, ['ok' => true]]; }
        }
        throw new RuntimeException('Data pendaftar tidak ditemukan.');
    });
}

function deleteRegistration($token, $id) {
    require_admin($token);
    return store_update('registrations', ['counter' => 0, 'rows' => []], function ($db) use ($id) {
        $n = count($db['rows']);
        $db['rows'] = array_values(array_filter($db['rows'], fn($r) => $r['id'] !== (string)$id));
        if (count($db['rows']) === $n) throw new RuntimeException('Data pendaftar tidak ditemukan.');
        return [$db, ['ok' => true]];
    });
}

/* ================= ROUTER ================= */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function out(array $o): void { echo json_encode($o, JSON_UNESCAPED_UNICODE); exit; }

if ($_SERVER['REQUEST_METHOD'] === 'GET') out(['success' => true, 'message' => 'VolunteerHub API (PHP) aktif.']);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); out(['success' => false, 'message' => 'Metode tidak diizinkan.']); }

$ALLOWED = ['submitRegistration', 'adminLogin', 'adminLogout', 'getAdminData', 'updateStatus', 'deleteRegistration'];

try {
    $req = json_decode((string)file_get_contents('php://input'), true);
    if (!is_array($req) || !in_array($req['fn'] ?? '', $ALLOWED, true)) out(['success' => false, 'message' => 'Perintah tidak dikenal.']);
    $args = is_array($req['args'] ?? null) ? $req['args'] : [];
    $result = ($req['fn'])(...$args);
    out(['success' => true, 'data' => $result]);
} catch (Throwable $e) {
    out(['success' => false, 'message' => $e instanceof RuntimeException ? $e->getMessage() : 'Terjadi kesalahan pada server.']);
}
