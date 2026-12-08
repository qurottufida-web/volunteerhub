# C1 — Kerangka Halaman (HTML Semantik)

## Elemen yang dipakai
| Elemen | Lokasi | Alasan |
|---|---|---|
| `<header>` | `index.html` baris 47 | Kepala situs berisi logo dan menu |
| `<nav aria-label="Navigasi utama">` | `index.html` baris 58 | Landmark navigasi; pembaca layar bisa melompat langsung. `<div>` tidak punya makna ini |
| `<nav aria-label="Navigasi footer">` | footer | Dibedakan dengan label agar tidak ambigu |
| `<main id="main">` | `index.html` baris 72; `admin.html` baris 76 | Isi utama; target "Lewati ke konten utama" |
| `<section>` + heading | Hero, Tentang, Program, Cara, Pendaftaran, Formulir; admin: `#view-ringkasan` (baris 79), `#view-data` (baris 147) | Kelompok topik yang punya judul; admin memakai `aria-labelledby` ke `<h1>` masing-masing |
| `<article>` | Kartu divisi (baris 146–170) | Tiap kartu berdiri sendiri |
| `<ol>/<li>` | Tiga langkah bergabung | Urutan langkah bermakna |
| `<form>`, `<fieldset>`, `<legend>` | Formulir | Mengelompokkan kontrol sejenis |
| `<aside>` | `admin.html` baris 46 (sidebar) | Menu samping, pelengkap konten utama |
| `<table>` + `<caption>` + `<th scope="col">` | Data Pendaftar | Data bertabel yang sebenarnya; judul tabel untuk pembaca layar |
| `<footer>` | bawah halaman | Kontak dan navigasi tambahan |

## Hierarki heading
Beranda: `h1` (hero) → `h2` (Tentang, Program, Cara, CTA) → `h3` (nilai, kartu, langkah). Pendaftaran: `h1` → `h2`. Admin: tiap tampilan punya **satu `<h1>`** (Ringkasan / Data Pendaftar); tampilan yang tidak aktif memakai atribut `hidden` sehingga hanya satu `h1` terlihat. Diuji otomatis: tidak ada lompatan level.

## Satu keputusan yang bisa dijelaskan
**Struktur:** Dua tampilan admin dibuat sebagai dua `<section>` dengan `aria-labelledby`, bukan dua `<div>`, karena setiap tampilan adalah bagian bertopik dengan judul sendiri; dengan `<section>` pembaca layar mengumumkannya sebagai wilayah bernama, sedangkan `<div>` tidak membawa makna. Tampilan yang tidak aktif diberi `hidden` agar hilang dari tampilan *dan* dari pohon aksesibilitas.

## Cara membuktikan
- DevTools > Elements: tunjukkan `<nav aria-label>` dan dua `<section>` admin.
- DevTools > Accessibility: landmark `banner`, `navigation`, `main`, `contentinfo`.
- Console: `[...document.querySelectorAll('h1,h2,h3')].filter(h=>h.offsetParent).map(h=>h.tagName)`.
