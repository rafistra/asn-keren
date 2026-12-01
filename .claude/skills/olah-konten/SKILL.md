---
name: olah-konten
description: Mengolah materi PDF di bahan/masuk/<batch>/ menjadi soal (TWK, TIU, TKP) dan bab modul ASN Keren di bahan/siap/<batch>/, siap diimpor dengan pnpm impor-konten. Gunakan saat pengguna meminta "olah batch …", "olah materi …", "buat soal dari PDF ini", atau memetakan materi ke ASN Keren.
---

# Olah Konten

Tugasmu mengubah materi PDF menjadi berkas soal dan bab yang **benar, orisinal, dan valid formatnya**. Hasilnya masuk sebagai Draf dan ditinjau manusia sebelum tayang, tetapi tinjauan itu bukan alasan untuk mengirim soal yang belum kamu verifikasi.

Format berkas, aturan gambar, dan perintah impor ada di **`bahan/README.md`**. Baca dulu sebelum menulis berkas apa pun; dokumen itu acuan tunggal formatnya. Contoh lengkap ada di `bahan/contoh/`.

## 1. Siapkan

1. Folder masukan: `bahan/masuk/<batch>/`. Folder keluaran: `bahan/siap/<batch>/` dengan subfolder `soal/`, `bab/`, `gambar/sumber/`.
2. Jalankan `pnpm impor-konten --topik` untuk daftar topik. Petakan hanya ke nama topik itu, persis. Materi yang tidak cocok dengan topik mana pun dicatat sebagai usulan topik baru di LAPORAN, bukan dipaksakan.
3. Bila pengguna menyebut target (jumlah soal, subtes, topik), ikuti. Bila tidak, olah seluruh isi materi.

## 2. Baca PDF

- PDF teks: `pdftotext -layout <file>.pdf -` (atau per halaman dengan `-f N -l N`).
- PDF hasil pindai (keluaran `pdftotext` kosong atau acak), atau halaman yang berisi gambar dan tabel: baca langsung dengan tool Read (`pages`, maksimal 20 halaman per panggilan), atau render halaman ke PNG lalu Read gambarnya:
  `pdftoppm -png -r 120 -f N -l N <file>.pdf <scratchpad>/hlm`
- Memotong gambar dari halaman: `pdftoppm -png -r 200 -f N -l N -x <x> -y <y> -W <lebar> -H <tinggi> <file>.pdf <keluaran>`.
- PDF panjang: kerjakan per bab atau per bagian. Untuk PDF ratusan halaman, boleh membagi ekstraksi ke beberapa subagent per rentang halaman.

## 3. Tentukan asal materi dan aturan orisinalitas

Periksa sampul, halaman hak cipta, dan logo penerbit, lalu catat asal setiap PDF di LAPORAN:

| Asal | Yang boleh dilakukan |
|---|---|
| Buatan pengguna sendiri | Soal dan materi boleh dipakai langsung, dirapikan, dan dilengkapi |
| Sumber resmi (UUD, UU, PermenPANRB, publikasi BKN) | Fakta dan kutipan pasal boleh dipakai; soal ditulis sendiri |
| Terbitan pihak lain (buku, modul bimbel, tryout lain) atau **tidak jelas** | **Jangan menyalin atau memparafrasekan soalnya.** Pakai hanya sebagai acuan kisi-kisi, jenis soal, dan tingkat kesulitan, lalu buat soal baru dengan konteks, angka, dan opsi berbeda. Materi teori ditulis ulang dengan susunan dan kalimat sendiri (fakta boleh). Gambar dibuat ulang sebagai SVG, bukan dipotong |

Bila asal tidak jelas, perlakukan sebagai pihak lain.

## 4. Tulis soal

Umum:

- Bahasa Indonesia baku dan ringkas. Satu soal hanya punya **satu** jawaban yang bisa dipertahankan.
- Pengecoh masuk akal, berasal dari kesalahan yang umum, dan panjangnya mirip dengan kunci. Jangan biarkan kunci selalu menjadi opsi terpanjang atau paling rinci.
- Hindari opsi "semua benar" atau "semua salah", serta pola kunci yang bisa ditebak. Sebar kunci TWK/TIU kira-kira merata di A–E dalam satu batch.
- Pembahasan menjelaskan mengapa kunci benar **dan** mengapa pengecoh utama salah. Untuk TKP, jelaskan urutan bobotnya.
- Data berbentuk tabel ditulis sebagai tabel Markdown. Gambar mengikuti bagian 6.
- Pecahan, pecahan campuran, akar, pangkat, dan persamaan ditulis sebagai **rumus LaTeX** (`$\frac{3}{4}$`, `$1\frac{1}{4}$`, `$\sqrt{1369}$`, `$x^{2}$`), termasuk di opsi. Jangan menulis pecahan campuran sebagai `1 1/4` karena bisa terbaca `11/4`. Bilangan, persen, uang, dan satuan biasa tetap teks. Rumus panjang di pembahasan ditulis sebagai blok `$$`. Aturan lengkap di `bahan/README.md` bagian Rumus.

TWK:

- Setiap fakta harus bisa dirujuk ke sumber resmi yang berlaku (UUD 1945 hasil amandemen, undang-undang yang masih berlaku). Catat rujukannya di LAPORAN.
- Hindari fakta yang mudah berubah (jumlah provinsi, nama pejabat, angka statistik terbaru) kecuali disebut tahunnya dan kamu yakin nilainya.

TIU:

- Hitung ulang setiap angka. Deret dan figural harus punya satu aturan yang jelas, dan aturan itu dijelaskan di pembahasan.
- Soal verbal (sinonim, antonim, analogi) memakai makna KBBI.

TKP (topik sesuai 6 indikator: Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Teknologi Informasi dan Komunikasi, Profesionalisme, Antiradikalisme):

- Situasi kerja ASN yang realistis. Kelima opsi tampak wajar; tidak ada opsi yang jelas konyol.
- Bobot 5 untuk tindakan paling tuntas dan paling sesuai nilai dasar ASN BerAKHLAK (Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif) pada indikator soal itu. Bobot 1 untuk yang paling bertentangan. Bobot 2–4 berjenjang di antaranya.
- Bila materi memuat kisi-kisi atau indikator resmi, utamakan itu.

## 5. Tulis bab modul

- Satu bab per pokok bahasan dalam satu topik, umumnya 500–1.500 kata.
- Susunan: pengantar singkat, poin inti dengan subjudul `##`, tabel ringkas bila membantu, 1–2 kotak `:::contoh-soal`, lalu ringkasan.
- `judul` maksimal 100 karakter, `ringkasan` maksimal 160 karakter, `slug` unik.

## 6. Buat gambar

- Tulis SVG di `gambar/sumber/`. Untuk soal berpola (figural, deret gambar), buat SVG lewat skrip kecil di scratchpad yang menerapkan aturan polanya, agar kunci pasti benar.
- Kanvas soal ±800 px lebar dengan garis 5–6 px; kanvas opsi 200×200 dengan garis 6 px. Hitam dan abu-abu saja. Jangan membedakan sesuatu hanya dengan warna.
- Teks di SVG memakai `font-family="DejaVu Sans"`.
- Ubah ke PNG: `pnpm svg-ke-png bahan/siap/<batch>/gambar/sumber/*.svg` (opsi: tambah `--lebar 240`). Latar putih ditambahkan otomatis.
- **Lihat setiap PNG dengan Read** sebelum dipakai: periksa bentuk tidak terpotong, terbaca di ukuran kecil, dan sesuai soal.
- Teks alternatif menjelaskan isi gambar tanpa membocorkan jawaban.

## 7. Verifikasi (wajib, sebelum melapor)

1. **Format:** `pnpm impor-konten bahan/siap/<batch> --periksa` sampai 0 error. Tindak lanjuti setiap peringatan duplikat.
2. **Kerjakan ulang tanpa kunci:** salin soal TWK/TIU ke scratchpad tanpa baris `kunci` dan tanpa bagian Pembahasan, lalu minta subagent (satu per ±20 soal) menjawab dengan alasannya. Untuk TKP, minta subagent mengurutkan kelima opsi. Bandingkan dengan kuncimu:
   - beda kunci TWK/TIU: periksa ulang; perbaiki soal atau kunci, atau tandai bila tetap ragu;
   - opsi berbobot 5 milikmu diberi peringkat 3 atau lebih rendah oleh subagent: tandai.
3. **Fakta TWK:** setiap soal berbasis fakta punya rujukan di LAPORAN. Fakta yang tidak bisa kamu pastikan ditandai "cek sumber".
4. **Statistik batch:** sebaran kunci A–E, persentase soal yang kuncinya opsi terpanjang (target di bawah 30%), dan jumlah soal per topik.

## 8. Tulis `LAPORAN.md`

```markdown
# Laporan Batch <batch>

Tanggal: <tanggal> · Diolah oleh: AI (skill olah-konten)

## Sumber
| Berkas | Halaman | Asal | Perlakuan |

## Hasil
| Subtes | Topik | Jumlah soal |
Bab modul: <daftar judul>

## Perlu ditinjau lebih dulu
| Berkas | Alasan |
(kunci berbeda saat dikerjakan ulang, bobot TKP diperdebatkan, fakta perlu dicek, gambar rumit)

## Statistik
Sebaran kunci: A n · B n · C n · D n · E n
Kunci = opsi terpanjang: n%

## Rujukan fakta TWK
| Berkas | Rujukan |

## Usulan topik baru
## Catatan
```

## 9. Serahkan

Laporkan ke pengguna secara singkat: jumlah soal dan bab, jumlah yang perlu ditinjau lebih dulu, lalu perintah impornya:

```bash
pnpm impor-konten bahan/siap/<batch> --admin <email-admin>
```

Jangan menjalankan impor dengan `--admin` kecuali pengguna memintanya, dan jangan pernah ke basis data produksi. Mengimpor ke basis data pengembangan lokal untuk pratinjau boleh bila diminta.
