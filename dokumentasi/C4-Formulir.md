# C4 — Formulir yang Menolong

## Kolom dan jenis input
| Kolom | Elemen / type | Wajib | Aturan |
|---|---|---|---|
| Nama lengkap | `input type="text"` | Ya | 3–80 karakter, huruf/spasi/titik/apostrof/strip |
| Email | `input type="email"` (baris 263) | Ya | Format email valid |
| WhatsApp | `input type="tel"` (baris 275) | Ya | `08…` / `+628…` (10–13 digit); karakter non-angka dibuang saat mengetik |
| Usia | `input type="number"` (baris 285) | Ya | Bilangan bulat 15–60 |
| Kota | `input type="text"` | Ya | 2–60 karakter |
| Divisi | `select` | Ya | Salah satu dari 5 divisi |
| Alasan bergabung | `textarea` | Ya | 30–500 karakter (ada penghitung) |
| Pengalaman | `textarea` | Tidak (ditulis "(opsional)") | Maks. 500 karakter |
| Ketersediaan | `checkbox` dalam `fieldset` | Ya | Minimal satu |
| Password admin | `input type="password"` di popup | Ya | Pesan inline + toast bila salah |

Setiap kontrol punya `<label for>`, petunjuk (`field-hint`) dan pesan (`field-message`) yang dihubungkan `aria-describedby`.

## Pesan kesalahan dan keberhasilan
- Muncul tepat di bawah kolom, bahasa sederhana, berisi cara memperbaiki (*"Format email tidak valid. Contoh yang benar: nama@email.com."*).
- Kolom salah diberi `aria-invalid="true"`; ringkasan di atas form `role="alert"`; fokus pindah ke kolom salah pertama.
- **Tidak hanya warna:** simbol "⚠ Perbaiki:" / "✓" lewat CSS `::before`.
- Notifikasi (toast) ikut muncul: "Ada yang belum pas" saat salah, "Berhasil mendaftar!" saat sukses. Toast bersifat tambahan; pesan utama tetap di dalam form.
- Placeholder diperbaiki ke `#7A736F` (kontras 4,66:1).

## Keamanan dan integrasi (tidak diubah)
Validasi diulang di `api/index.php`; email ganda ditolak; tombol dikunci saat mengirim; `flock` mencegah tabrakan data; honeypot anti-bot.

## Satu keputusan: `type="tel"` untuk WhatsApp
Nomor telepon bukan angka untuk dihitung (diawali 0 atau `+`), jadi `type="number"` salah. `type="tel"` memunculkan keypad angka di HP tanpa membuang angka 0 di depan.

## Satu keputusan: usia 15–60 dibaca dari atribut HTML
Batas `min`/`max` ditulis sekali di HTML, JavaScript membacanya, server mengecek ulang. Bukti: isi 10 → "Usia minimal 15 tahun…"; 70 → "Usia maksimal 60 tahun."; 21 → ✓.

## Hasil uji otomatis
Lihat `Checklist-Pengujian.md` bagian A (semua skenario lolos).
