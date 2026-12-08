# Laporan Audit VolunteerHub — WEB-02

Diaudit dari source code (HTML, CSS, JS, PHP, dokumentasi) lalu **dijalankan di Chromium** (Playwright) terhadap versi asli dan versi perbaikan.

> **Batas pengujian (jujur):** PHP tidak tersedia di lingkungan audit, jadi `api/index.php` **tidak dijalankan ulang** dan **tidak diubah sama sekali** (hasil uji backend PHP 8.3 pada dokumentasi lama tetap berlaku karena filenya identik). Frontend diuji dengan server tiruan berkontrak sama (`js/api.js` memanggil `fn` + `args`). Belum diuji: XAMPP asli di komputermu, foto Unsplash dan font Google (sandbox tanpa internet), pembaca layar sungguhan, HP fisik. Lihat bagian "Yang wajib kamu uji sendiri".

## 1. Hasil audit per kompetensi (sebelum perbaikan)

### C1 — Kerangka Halaman → **SUDAH SESUAI** (dengan catatan kecil)
| Temuan | Bukti | Status |
|---|---|---|
| `header`, `nav` (berlabel), `main`, `section`, `article`, `ol`, `footer`, `fieldset/legend` dipakai sesuai fungsi | `index.html` | Sesuai |
| Heading `h1 → h2 → h3` tidak melompat (footer sudah `h2`) | dicek lewat script | Sesuai |
| Alasan `<nav>` vs `<div>` terdokumentasi | `dokumentasi/C1-…` | Sesuai |
| `admin.html`: satu `<h1>` tetap "Dashboard Pendaftar", tanpa skip link, dua bagian hanya `section` biasa | `admin.html` | **Perlu diperbaiki** |
| Modal login & modal admin: tidak ada perangkap fokus | `script.js`, `admin.js` | **Perlu diperbaiki** |

### C4 — Formulir yang Menolong → **SUDAH SESUAI** (inti), **PERLU DIPERBAIKI** (detail)
| Temuan | Status |
|---|---|
| Semua kolom punya `<label for>`, jenis input tepat (`email`, `tel`, `number`, `select`, `textarea`, `checkbox`+`fieldset`) | Sesuai |
| Validasi di browser **dan** diulang di server; pesan jelas berisi cara memperbaiki; `aria-invalid`, `aria-describedby`, `role="alert"` | Sesuai |
| Form tidak terkirim bila tidak valid (diuji: 8 pesan, 0 panggilan server) | Sesuai |
| Panel sukses + nomor VH-… | Sesuai |
| Warna placeholder `#A8A19D` di putih kontrasnya sekitar 2,5:1 (di bawah 4,5:1) | **Perlu diperbaiki** |
| Notifikasi login salah hanya inline | **Perlu diperbaiki** (ditambah toast) |

### C3 — Enak di HP → **PERLU DIPERBAIKI**
| Temuan | Bukti terukur | Status |
|---|---|---|
| CSS terpisah (`style.css`, `admin.css`), Grid + Flexbox + media query | source | Sesuai |
| Tidak ada scroll horizontal di 320–1366 px | diukur | Sesuai — **tapi** `body{overflow-x:hidden}` bisa menyembunyikan overflow; kini dicek per elemen |
| Navbar publik jadi hamburger ≤900 px | diuji | Sesuai |
| **Sidebar admin hanya menumpuk di atas** (tidak bisa dibuka/ditutup) | source + uji | **Belum terpenuhi** (permintaanmu poin 5) |
| **Tabel pendaftar di 375 px:** lebar isi 897 px dalam kotak 291 px → harus geser samping | diukur | **Perlu diperbaiki** |
| Target sentuh: tombol Detail/Hapus tinggi **28 px**, dropdown status **28 px**, tombol tutup toast kecil (< 44 px disarankan) | diukur | **Perlu diperbaiki** |
| Tombol `.btn` otomatis selebar layar ≤640 px, termasuk tombol kecil di modal | source | Perlu diperbaiki |
| Tidak ada breakpoint khusus 320/425 px | source | Perlu diperbaiki |

## 2. Masalah menu admin (poin 3) — akar masalah terbukti
Menu "Ringkasan" dan "Data Pendaftar" hanyalah **tautan scroll** (`scrollIntoView`) pada **satu halaman panjang**. Diuji pada versi asli: setelah klik "Data Pendaftar", Ringkasan **masih terlihat**, judul **tetap** "Dashboard Pendaftar", dan hash URL **kosong** (jadi tombol Back tidak berfungsi). Status menu aktif juga hanya diubah saat diklik.

## 3. Temuan lain
1. Teks konfirmasi hapus menyebut **"Google Sheets"**, padahal penyimpanan sudah file PHP → diperbaiki.
2. Bila foto Unsplash gagal dimuat, area foto menjadi **kotak kosong** → diberi panel cadangan berlogo.
3. Fokus keyboard bisa **tertutup header sticky** → `scroll-padding-top`.
4. `api/config.php` berisi password default `relawan2026` → **ganti sebelum dipakai nyata/dipublikasikan** (sudah dikecualikan dari Git oleh `.gitignore`).
5. Dokumen lama mencatat bukti "Spreadsheet" dan "Google Sheets" yang sudah tidak relevan → disesuaikan.

## 4. Perubahan yang dilakukan
| Area | File | Perubahan |
|---|---|---|
| Navigasi admin | `admin.html`, `js/admin.js` | Dua tampilan nyata (`#ringkasan`, `#data`), routing hash, tombol Back/Forward berfungsi, `aria-current`, judul tab & `<h1>` berganti, fokus pindah ke judul, tautan "Kembali ke Ringkasan", kartu statistik membuka Data dengan filter |
| Dashboard | `admin.html`, `css/admin.css` | Statistik beranimasi, grafik, panel "Pendaftar Terbaru", peringatan "N menunggu tinjauan", lencana di menu, skeleton loading, empty state |
| Responsif admin | `css/admin.css`, `js/admin.js` | Sidebar → drawer geser (tombol menu, scrim, Esc, perangkap fokus); tabel → kartu ≤760 px; target sentuh ≥40–44 px |
| Notifikasi | `js/ui.js` (baru), `css/style.css` | Toast 3 jenis dengan ikon wajah lucu, animasi masuk/keluar, bilah waktu, jeda saat hover/fokus, tombol tutup, batas 4 toast |
| Suara | `js/ui.js` | Nada buatan sendiri (Web Audio, tanpa file audio/hak cipta), **default mati**, tombol di navbar & admin, preferensi di `localStorage`, tidak pernah bunyi saat halaman dibuka |
| Animasi | `css/style.css`, `js/script.js` | Rangkaian masuk hero, muncul saat scroll (hanya bila JS aktif), hover kartu/tombol, transisi antar tampilan + bilah progres, dropdown menu halus, `@view-transition`, **`prefers-reduced-motion` dihormati** |
| Navigasi publik | `js/script.js` | Tombol Back browser bekerja antar Beranda ↔ Pendaftaran (`#daftar`), penanda menu aktif saat scroll |
| Aksesibilitas | semua | Perangkap fokus modal, fokus tidak tertutup header, kontras diperbaiki, label tombol deskriptif |
| Tidak diubah | `api/*`, `data/*`, logika validasi `js/script.js` bagian C4, `js/api.js`, `js/config.js` | Backend, database, dan aturan validasi dipertahankan |

## 5. Hasil pengujian sesudah perbaikan (202 pemeriksaan otomatis, semua lolos)
Rincian ada di `Checklist-Pengujian.md`.
