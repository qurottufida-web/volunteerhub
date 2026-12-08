# C3 — Enak di HP (Responsif)

## Pendekatan
Stylesheet terpisah: `css/style.css` (situs) dan `css/admin.css` (dashboard). Variabel CSS, **Grid** untuk kartu/form/dashboard, **Flexbox** untuk navbar dan baris tombol, **media query** pada 1100 · 1024 · 900 · 760 · 640 · 420 px.

| Breakpoint | Perubahan |
|---|---|
| ≤1100 px | Navbar dirapatkan; statistik admin 2 kolom; grafik 1 kolom |
| ≤1024 px | Kartu divisi 2 kolom; pendaftaran 1 kolom |
| ≤900 px | Navbar → **hamburger** dropdown beranimasi (`aria-expanded`, `aria-controls`); sidebar admin → **drawer geser** (tombol menu, scrim, Esc, fokus terkurung) |
| ≤760 px | **Tabel pendaftar → kartu** (label kolom dari `data-label`) |
| ≤640 px | Kartu 1 kolom; form 1 kolom; tombol utama selebar layar; **toast pindah ke bawah** |
| ≤420 px | Padding dan tipografi dirapatkan; statistik tersusun vertikal |

## Satu keputusan: tabel menjadi kartu di ≤760 px
Diukur pada versi lama: di 375 px tabel selebar 897 px di kotak 291 px sehingga harus digeser samping dan kolom Aksi tersembunyi. Kini tiap baris menjadi kartu; label kolom ditulis sekali di JS sebagai `data-label` dan ditampilkan CSS lewat `attr()`. Bukti: di 375 px `scrollWidth` kotak tabel ≤ `clientWidth` dan tombol Detail/Hapus tingginya 44 px.

## Bukti
- Pada 320, 375, 425, 768, 1024, 1366 px untuk beranda, pendaftaran (termasuk keadaan error), admin Ringkasan, dan admin Data: tidak ada elemen yang melebihi lebar layar dan tidak ada scroll horizontal (cek per elemen, bukan hanya `scrollWidth`).
- Kontrol formulir ≥44 px tinggi; tombol aksi tabel di HP 44 px.
- Screenshot dan video: lihat `Panduan-Bukti-Portal.md`.
