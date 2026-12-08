# VolunteerHub — Website Pendaftaran Relawan

Website pendaftaran relawan, **sepenuhnya di VS Code + XAMPP** (tanpa Google Apps Script). Disiapkan untuk kompetensi **WEB-02 Membangun Antarmuka Web** (C1 semantik, C4 formulir, C3 responsif).

## Teknologi
HTML5 semantik, CSS (Grid, Flexbox, variabel CSS, media query), JavaScript vanilla, **PHP** (backend) dengan penyimpanan file di folder `data/`.

## Struktur folder
| File / folder | Fungsi |
|---|---|
| `index.html` | Halaman publik: landing + formulir pendaftaran. Navbar memuat popup **Masuk Admin** |
| `admin.html` | Dashboard admin (hanya bisa dibuka setelah login) |
| `css/style.css`, `css/admin.css` | Gaya utama dan gaya dashboard |
| `js/script.js` | Navigasi & transisi tampilan, validasi formulir, popup login |
| `js/ui.js` | Komponen bersama: toast, suara notifikasi, modal, animasi scroll |
| `js/admin.js` | Dashboard: dua tampilan (Ringkasan / Data Pendaftar), tabel, filter, ubah status, hapus, menu geser HP |
| `js/api.js`, `js/config.js` | Pemanggil backend (`API_URL = api/index.php`) |
| `api/index.php` | Backend: validasi server, simpan data, login admin |
| `api/config.php` | **Password admin** (tidak ikut GitHub) |
| `api/config.example.php` | Contoh konfigurasi |
| `data/` | Tempat data pendaftar (dibuat otomatis, dilindungi dari akses browser) |
| `assets/` | Ikon dan folder gambar |
| `dokumentasi/` | Dokumentasi C1, C4, C3 dan checklist pengujian |

## Menjalankan (XAMPP)
1. Buka **XAMPP Control Panel**, klik **Start** pada modul **Apache**.
2. Letakkan folder proyek di `C:\xampp\htdocs\` (misal `C:\xampp\htdocs\VolunteerHub-final`).
3. Buka `http://localhost/VolunteerHub-final/index.html`.
   Jangan membuka dengan klik dua kali (`file:///`), karena PHP tidak berjalan di sana.
4. Edit proyek di VS Code: **File > Open Folder** pada folder yang sama di `htdocs`.

## Password admin
- Default di `api/config.php`: **`relawan2026`**. **Segera ganti** pada baris `'admin_password'`.
- Klik **Masuk Admin** di navbar (di HP lewat menu hamburger), masukkan password, lalu kamu masuk ke dashboard.
- Gagal login 5 kali mengunci login 10 menit.

## Data pendaftar
Tersimpan di `data/registrations.php` (berformat JSON dengan baris penjaga di awal, jadi tidak bisa dibaca lewat browser). Untuk cadangan, salin file itu. Untuk mengosongkan data, hapus `data/registrations.php`.

## Keamanan
- Validasi dijalankan lagi di server (`api/index.php`), bukan hanya di browser.
- Password hanya ada di PHP; browser hanya menerima token sesi acak (2 jam) yang disimpan di server dalam bentuk hash.
- Email ganda ditolak, tombol kirim dikunci saat proses (cegah kirim ganda), ada honeypot anti-bot.
- Endpoint hanya menerima enam perintah pada daftar putih.
- Data dan `config.php` dilindungi baris penjaga PHP dan `.htaccess`.

## Fitur baru
- **Admin:** menu Ringkasan dan Data Pendaftar benar-benar berpindah tampilan (`admin.html#ringkasan` / `#data`), tombol Back browser berfungsi; di HP menu menjadi drawer geser dan tabel menjadi kartu.
- **Notifikasi:** toast dengan ikon wajah lucu. **Suara** (nada sintetis buatan sendiri) **default mati**; nyalakan lewat ikon speaker di navbar/admin. Pilihan tersimpan di browser.
- **Animasi** menghormati pengaturan *reduce motion* sistem operasi.

## Menguji
Lihat `dokumentasi/Checklist-Pengujian.md`, `dokumentasi/Laporan-Audit.md`, dan `dokumentasi/Panduan-Bukti-Portal.md`.
- **Formulir:** ikuti `dokumentasi/Checklist-Pengujian.md`.
- **Responsif:** F12 > ikon perangkat, uji 320, 375, 768, 1024, 1366 px.
- **Login:** navbar > Masuk Admin > dashboard.

## GitHub
Aman diunggah: `.gitignore` sudah mengecualikan `api/config.php` dan `data/*.php`. **GitHub Pages tidak menjalankan PHP**, jadi formulir dan login tidak berfungsi di sana (tampilan dan validasi di browser tetap tampil). Demo online butuh hosting PHP.

## Jika ada masalah
| Gejala | Solusi |
|---|---|
| "Halaman dibuka dari file://…" | Buka lewat `http://localhost/...` |
| "Server tidak membalas JSON…" | Apache/PHP belum menyala, atau folder tidak di `htdocs` |
| "Penyimpanan tidak bisa dibuka…" | Beri izin tulis pada folder `data/` |
| "Password salah." | Cek `api/config.php` |
| Terkunci 10 menit | Hapus `data/security.php` |
