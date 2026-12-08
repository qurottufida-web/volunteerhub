# Checklist Pengujian

Diuji otomatis di Chromium (Playwright) terhadap frontend dengan **server tiruan** berkontrak sama dengan `api/index.php`. Total **202 pemeriksaan, semuanya lolos** pada putaran akhir. Centang kolom "Kamu" setelah mengulanginya sendiri di XAMPP.

## A. C4 — Formulir
| # | Skenario | Hasil diharapkan | Otomatis | Kamu |
|---|---|---|---|---|
| 1 | Kirim kosong | 8 pesan "wajib diisi", 0 panggilan server, fokus ke Nama, toast error | ✅ | ☐ |
| 2 | Nama `Si` | Pesan minimal 3 karakter | ✅ | ☐ |
| 3 | Email `abc@` | Pesan format + contoh | ✅ | ☐ |
| 4 | WhatsApp `12345` | Pesan format 08… / +628… | ✅ | ☐ |
| 5 | Usia `10` / `70` | "minimal 15" / "maksimal 60" | ✅ | ☐ |
| 6 | Alasan `pendek` | "terlalu pendek (6/30…)" | ✅ | ☐ |
| 7 | Semua benar | ≥7 kolom ✓, panel sukses VH-…, toast "Berhasil mendaftar!" | ✅ | ☐ |
| 8 | Payload ke server | Nama field sama seperti sebelumnya | ✅ | ☐ |
| 9 | Email ganda | Pesan di kolom email, tidak sukses | ✅ | ☐ |
| 10 | Semua kolom berlabel, jenis input sesuai | tidak ada kolom tanpa `<label>` | ✅ | ☐ |

## B. C1 — Struktur
| Skenario | Hasil | Otomatis | Kamu |
|---|---|---|---|
| Landmark header/nav/main/footer ada | ✅ | ✅ | ☐ |
| Heading beranda tidak melompat; satu `h1` terlihat | ✅ | ✅ | ☐ |
| Skip link: Tab pertama → Enter → fokus ke `<main>` | ✅ | ✅ | ☐ |
| Semua tombol/tautan punya nama aksesibel; id unik | ✅ | ✅ | ☐ |

## C. Navigasi admin (poin 3)
| Skenario | Hasil | Otomatis | Kamu |
|---|---|---|---|
| Buka `admin.html` tanpa login | kembali ke beranda + popup login + toast | ✅ | ☐ |
| Login salah / benar | pesan error / dashboard | ✅ | ☐ |
| Awal: Ringkasan terlihat, Data **tersembunyi** | ✅ | ✅ | ☐ |
| Klik "Data Pendaftar" | Ringkasan **hilang**, tabel tampil, `<h1>` & judul tab berganti, hash `#data`, `aria-current` pindah | ✅ | ☐ |
| Tautan "Kembali ke Ringkasan"; tombol Back/Forward browser | ✅ | ✅ | ☐ |
| Kartu statistik "Menunggu" → Data terfilter | ✅ | ✅ | ☐ |
| Cari, filter divisi/status, reset, empty state | ✅ | ✅ | ☐ |
| Ubah status → toast "Data berhasil disimpan" | ✅ | ✅ | ☐ |
| Detail (Esc menutup); Hapus: Batal tidak menghapus, "Ya, hapus" menghapus + toast | ✅ | ✅ | ☐ |
| Muat ulang, buka langsung `#data`, hash ngawur → Ringkasan, logout | ✅ | ✅ | ☐ |

## D. Notifikasi dan suara
| Skenario | Hasil | Otomatis | Kamu |
|---|---|---|---|
| Halaman dibuka | **0** AudioContext/oscillator (tidak ada suara otomatis) | ✅ | ☐ |
| Suara mati: toast muncul tanpa bunyi | ✅ | ✅ | ☐ |
| Nyalakan: `aria-pressed=true`, tersimpan di localStorage, bunyi contoh | ✅ | ✅ | ☐ |
| Suara hidup: toast sukses/error/info berbunyi; opsi `sound:false` senyap | ✅ | ✅ | ☐ |
| Reload dengan suara hidup: tetap hidup, **tidak** berbunyi sendiri | ✅ | ✅ | ☐ |
| Toast ditutup manual dan hilang otomatis | ✅ | ✅ | ☐ |
| **Dengarkan sendiri**: apakah nadanya lembut dan tidak mengganggu? | – | ❌ tidak bisa diuji otomatis | ☐ |

## E. C3 — Responsif (cek per elemen, tanpa overflow)
| Lebar | Beranda | Pendaftaran + error | Admin Ringkasan | Admin Data | Menu/drawer | Toast |
|---|---|---|---|---|---|---|
| 320 | ✅ | ✅ | ✅ | ✅ (kartu) | ✅ | ✅ |
| 375 | ✅ | ✅ | ✅ | ✅ (kartu) | ✅ | ✅ |
| 425 | ✅ | ✅ | ✅ | ✅ (kartu) | ✅ | ✅ |
| 768 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 1024 | ✅ | ✅ | ✅ | ✅ | – | ✅ |
| 1366 | ✅ | ✅ | ✅ | ✅ | – | ✅ |

Tambahan: hamburger & drawer terbuka/tertutup, Esc, klik scrim, fokus terkurung, menu dari drawer memindah tampilan; kontrol form ≥44 px; target sentuh admin ≥40 px.

## F. Aksesibilitas dan gerak
| Skenario | Hasil |
|---|---|
| Kontras 17 pasangan warna utama ≥4,5:1 (dihitung) | ✅ |
| Fokus keyboard terlihat pada 14 Tab pertama; Tab terkurung di modal; fokus kembali ke pemicu | ✅ |
| `prefers-reduced-motion`: semua konten langsung tampil, durasi ≈0, pindah tampilan instan | ✅ |

## G. Backend (tidak diubah)
`api/index.php` identik dengan versi sebelumnya; hasil uji PHP 8.3 sungguhan pada dokumentasi lama (email ganda, validasi server, token, 403 pada `data/`, kunci login 5×) tetap berlaku. **Ulangi di XAMPP milikmu:** daftar 2 orang, login, ubah status, hapus, logout, buka `http://localhost/…/data/registrations.php` (harus 403).

## H. Belum diuji (wajib kamu lakukan)
XAMPP asli · foto Unsplash dan font Google (butuh internet) · pembaca layar (NVDA/TalkBack) · HP fisik · kenyamanan suara · Safari/Firefox (diuji hanya Chromium).
