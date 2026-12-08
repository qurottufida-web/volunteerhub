# VolunteerHub — Platform Pendaftaran Relawan Kegiatan

**VolunteerHub** adalah aplikasi web pendaftaran relawan berbasis HTML5, CSS3, Vanilla JavaScript, dan PHP yang dirancang untuk menggantikan pencatatan manual. Proyek ini dikembangkan untuk memenuhi kompetensi **WEB-02**:
* **C1:** Struktur halaman menggunakan markup semantik.
* **C4:** Formulir dengan validasi dan pesan yang jelas.
* **C3:** Tata letak responsif untuk berbagai ukuran layar.

---

## Tampilan Antarmuka & Bukti Demo

* **Tautan Video Demo:** `[cooming soon]`

### Tangkapan Layar (Screenshot)
| Halaman Beranda | Formulir Pendaftaran | Dasbor Admin |
| :---: | :---: | :---: |
| ![Beranda](dokumentasi/screenshoot/beranda.png) | ![Formulir](dokumentasi/screenshoot/formulir%20pendaftaran.png) | ![Admin](dokumentasi/screenshoot/halaman%20admin.png) |

---

## Ringkasan Teknis (Standar WEB-02)

1. **Kerangka Semantik (`C1`):** Menggunakan elemen `<header>`, `<nav>`, `<main>`, `<section>`, dan `<footer>` pada `index.html` serta `admin.html` untuk meningkatkan aksesibilitas dan kemudahan pembaca layar.
2. **Formulir & Validasi (`C4`):** Menggabungkan input semantik (`type="email"`, `type="tel"`, dsb.) dengan validasi *client-side* JavaScript dan backend PHP untuk mengantisipasi kolom kosong atau format yang salah.
3. **Responsivitas (`C3`):** Memanfaatkan CSS Grid, Flexbox, dan *Media Queries* (`max-width: 768px`) agar tampilan menyesuaikan perangkat seluler hingga layar desktop.

---

## Pembagian Peran & Penggunaan AI

* **Peran Pengembang (Mandiri):** Merancang alur pengguna, menulis kerangka HTML/CSS/PHP utama, melakukan pengujian langsung pada berbagai ukuran layar, serta merekam video demo.
* **Peran AI (Asisten Pengembangan):** Memberikan referensi pola validasi (*regex*), membantu meninjau struktur kode, serta menyusun kerangka dokumentasi teknis.

---

## Cara Menjalankan Proyek

1. Pastikan PHP/XAMPP sudah terpasang.
2. Jalankan server lokal di folder proyek:
   ```bash
   php -S localhost:8000
