# Panduan Bukti untuk Portal Kompetensi (WEB-02)

Portal meminta: **artefak hasil, riwayat proses, penjelasan singkat, penggunaan AI** (video opsional). Bagian penjelasan: *Yang saya bangun/amati · Kontribusi saya · Satu keputusan teknis*, dengan penunjuk file dan baris.

> **Penting:** portal menegaskan penjelasan bukti harus **kamu tulis sendiri**, dan pembimbing menilai pemahamanmu. Draf di bawah hanya kerangka. Tulis ulang dengan kata-katamu, ubah bila tidak sesuai kenyataan, dan **jujur menulis bahwa AI membantu audit dan redesign**. Pastikan kamu bisa menjelaskan tiap baris yang kamu tunjuk. Cek juga apakah portal meminta awalan kalimat khusus (untuk C1: "Struktur:") untuk C3 dan C4.

## C1 — Kerangka halaman
- **Artefak:** `index.html`, `admin.html`
- **Tunjukkan:** `index.html` baris 47–72 (`header`, `nav`, `main`); baris 146–170 (`article`); `admin.html` baris 46–79 (`aside`, `nav`, `main`, `section`)
- **Draf "Satu keputusan teknis":** "Struktur: Dua tampilan admin saya buat sebagai `<section aria-labelledby>` dengan `<h1>` sendiri, bukan `<div>`, karena masing-masing adalah bagian bertopik. Pembaca layar mengumumkannya sebagai wilayah bernama dan `<div>` tidak. Tampilan yang tidak aktif memakai `hidden`."
- **Riwayat proses:** commit Git per perubahan (lihat bawah).

## C4 — Formulir
- **Artefak:** `index.html` baris 248–364 (formulir), `js/script.js` baris 189 (`var V`) dan 248–275 (`setState`, `validateField`), `api/index.php` (`validate_registration`)
- **Draf keputusan:** "WhatsApp memakai `type="tel"` karena nomor diawali 0/+ dan tidak dihitung; keypad angka muncul tanpa menghapus angka 0. Saya memastikan pesan validasi bekerja dengan mengisi `abc@`, `12345`, usia 10 dan 70, lalu data benar, dan memeriksa pesan muncul serta form tidak terkirim."
- **Video (opsional):** 0:00 masalah · 0:40 struktur · 1:30 isian salah + pesan · 2:20 isian benar + sukses · 3:00 HP vs laptop.

## C3 — Enak di HP
- **Artefak:** `css/style.css` baris 501–548 (≤900/640 px), `css/admin.css` baris 193–237 (drawer dan tabel→kartu)
- **Draf keputusan:** "Tabel pendaftar saya ubah jadi kartu di ≤760 px, karena di 375 px tabel 897 px dalam kotak 291 px dan kolom Aksi tersembunyi. Saya memastikan lewat DevTools di 320/375/768/1366 px: tidak ada scroll horizontal dan tombol bisa disentuh."

## Riwayat proses (agar ada bukti nyata)
```
git init && git add . && git commit -m "Proyek awal"   # jika belum ada riwayat
git commit -am "Admin: dua tampilan nyata dengan routing hash"
git commit -am "Notifikasi toast + suara opsional"
git commit -am "Responsif: drawer admin, tabel jadi kartu"
```
(`api/config.php` dan `data/*.php` sudah dikecualikan `.gitignore`.) Samarkan data pendaftar asli di screenshot; pakai data contoh.

## Daftar screenshot yang harus kamu ambil
**C1:** 1) Elements: `<nav aria-label>`, `<main>`, dua `<section>` admin. 2) Accessibility tree (banner, navigation, main, contentinfo). 3) Console hierarki heading.
**C4:** 4) Form kosong dikirim (pesan merah + toast). 5) Tiap salah: email, WA, usia 10/70, alasan pendek. 6) Form benar (✓ hijau). 7) Panel sukses + toast "Berhasil mendaftar!". 8) Email ganda ditolak. 9) Tab Network: tidak ada request saat form belum valid.
**C3:** 10) Beranda 1366 px. 11) Beranda 375 px menu tertutup dan terbuka. 12) Pendaftaran 375 px. 13) Admin Ringkasan 1366 dan 375 px. 14) Drawer admin terbuka di 375 px. 15) Admin Data 1366 px (tabel) dan 375 px (kartu). 16) Hasil `document.documentElement.scrollWidth - document.documentElement.clientWidth` = 0 di 320/375/768/1366.
**Navigasi admin:** 17) Ringkasan lalu Data Pendaftar (isi berbeda, URL `#data`). 18) Filter + reset.
**Notifikasi/suara:** 19) Toast sukses, error, info. 20) Tombol suara hidup/mati. 21) Video singkat 20–30 dtk dengan suara hidup.
**Gerak:** 22) DevTools Rendering → Emulate `prefers-reduced-motion: reduce`.
**Backend:** 23) `data/registrations.php` dibuka lewat browser → 403.
