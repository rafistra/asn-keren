# Bahan Konten

Folder kerja untuk mengubah materi (PDF) menjadi soal dan bab modul ASN Keren dengan bantuan AI. Alurnya:

```
bahan/masuk/<batch>/   materi sumber (PDF)              ← Anda menaruh di sini
        │  AI (skill olah-konten): "olah batch <batch>"
        ▼
bahan/siap/<batch>/    soal/*.md, bab/*.md, gambar/, LAPORAN.md
        │  pnpm impor-konten bahan/siap/<batch> --admin <email>
        ▼
Admin › Bank Soal / Modul Belajar   semua berstatus Draf → tinjau → Tayangkan
```

`masuk/` dan `siap/` tidak masuk repo (`.gitignore`) karena materi sumber bisa berhak cipta. Simpan cadangannya sendiri. `contoh/` adalah batch contoh yang juga dipakai test.

Nama batch: huruf kecil dan tanda hubung, diawali tanggal, mis. `2026-12-twk-pancasila`.

## Struktur batch siap impor

```
bahan/siap/<batch>/
  soal/        satu berkas .md per soal
  bab/         satu berkas .md per bab modul
  gambar/      PNG/JPG/WebP ≤ 1 MB, dirujuk dari berkas .md
    sumber/    SVG asal gambar buatan AI (untuk revisi, tidak diimpor)
  LAPORAN.md   ringkasan dan daftar soal yang perlu ditinjau (tidak diimpor)
```

Nama berkas bebas tetapi sebaiknya `<subtes>-<topik>-<nomor>.md`, mis. `tiu-figural-003.md`. Urutan impor mengikuti urutan nama.

## Format soal (`soal/*.md`)

```markdown
---
subtes: TIU
topik: Numerik
kunci: C
sumber: Latihan-SKD.pdf hlm. 12
---

## Soal

Teks soal dalam Markdown: **tebal**, _miring_, daftar, tabel, dan gambar.

| Bulan | Jumlah |
|---|--:|
| Januari | 120 |

![Teks alternatif yang menjelaskan isi gambar](../gambar/tiu-numerik-001.png)

## Opsi

A. 115
B. 120
C. 125
D. 130
E. 135

## Pembahasan

Penjelasan dalam Markdown, boleh dengan tabel dan gambar.
```

Aturan:

| Bagian | Aturan |
|---|---|
| `subtes` | `TWK`, `TIU`, atau `TKP` |
| `topik` | Nama topik yang **sudah ada** untuk subtes itu. Lihat daftarnya: `pnpm impor-konten --topik` |
| `kunci` | TWK/TIU: huruf `A`–`E`. TKP: jangan diisi |
| `sumber` | Opsional, hanya catatan. Tidak diimpor |
| `## Opsi` | Tepat 5 baris `A.` sampai `E.`, berurutan. Teks opsi wajib dan berupa teks biasa |
| Bobot TKP | Tulis di depan teks opsi: `A. [3] teks`. Bobot 1–5 masing-masing dipakai tepat sekali |
| Rumus di opsi | Tulis di antara tanda `$`: `D. $1\frac{1}{4}$`. Lihat bagian Rumus |
| Gambar opsi | Satu gambar per opsi, di baris yang sama atau baris berikutnya: `A. Titik di kiri atas ![alt](../gambar/x-a.png)`. Teks opsi tetap wajib, cukup keterangan singkat |
| `## Pembahasan` | Wajib |

## Format bab modul (`bab/*.md`)

```markdown
---
subtes: TWK
topik: Pancasila
judul: Pancasila sebagai Dasar Negara
slug: pancasila-sebagai-dasar-negara
ringkasan: Maksimal 160 karakter.
---

## Subjudul

Isi bab dalam Markdown: subjudul (`##`, `###`), paragraf, daftar, tabel, gambar.

:::contoh-soal
Kotak "Contoh Soal" di modul.

**Jawaban:** …
:::
```

`judul` maksimal 100 karakter. `slug` opsional; bila kosong dibuat dari judul dan harus unik. Estimasi waktu baca dihitung otomatis.

## Rumus

Rumus ditulis dengan LaTeX dan tampil sebagai rumus matematika sungguhan (pecahan bertingkat, akar, pangkat) di soal, opsi, pembahasan, dan modul.

| Penulisan | Hasil |
|---|---|
| `$\frac{3}{4}$` di tengah kalimat atau di opsi | Rumus sebaris |
| `$$` di baris sendiri, rumus, lalu `$$` di baris sendiri | Rumus di baris tersendiri, rata tengah |
| `\$` | Tanda dolar biasa |

Contoh yang sering dipakai: `\frac{a}{b}` (pecahan), `1\frac{1}{4}` (pecahan campuran), `x^{2}` (pangkat), `\sqrt{1369}` (akar), `\sqrt[3]{27}` (akar pangkat tiga), `\times`, `\div`, `\le`, `\ge`, `\ne`, `\pi`.

Kapan memakai rumus: pecahan, akar, pangkat, dan persamaan. Bilangan dan satuan biasa (`125`, `Rp288.000`, `37,5%`, `48 km/jam`) tetap ditulis sebagai teks. Rumus yang tidak valid atau memakai perintah yang tidak diizinkan (mis. `\href`) dilaporkan saat `--periksa`.

## Gambar

- Format PNG, JPG, atau WebP, maksimal 1 MB. Path ditulis relatif terhadap berkas `.md` (`../gambar/…`) dan harus berada di dalam folder batch.
- **Latar putih solid.** PNG transparan dengan garis gelap tidak terlihat di mode gelap.
- Gambar soal sekitar 800 px lebarnya. Gambar opsi tampil maksimal 192 px tingginya, jadi buat bentuk sederhana dengan garis tebal.
- Gambar buatan AI ditulis sebagai SVG di `gambar/sumber/`, lalu diubah ke PNG:

  ```bash
  pnpm svg-ke-png bahan/siap/<batch>/gambar/sumber/*.svg            # lebar 800 px
  pnpm svg-ke-png bahan/siap/<batch>/gambar/sumber/*-opsi-*.svg --lebar 240
  ```

- Tabel ditulis sebagai tabel Markdown, bukan gambar.

## Memeriksa dan mengimpor

```bash
pnpm impor-konten bahan/siap/<batch> --periksa             # validasi tanpa menulis
pnpm impor-konten bahan/siap/<batch> --admin <email-admin> # impor sebagai Draf
```

- Validasinya sama dengan editor soal dan modul. Hanya berkas valid yang diimpor; berkas error dilaporkan beserta alasannya.
- Perintah ini aman dijalankan ulang. Berkas yang sama persis dengan impor sebelumnya dilewati, jadi setelah memperbaiki berkas error cukup jalankan lagi perintah yang sama.
- Berkas yang diubah setelah diimpor dianggap soal baru. Perbaiki soal yang sudah diimpor lewat editor Admin, bukan dengan mengimpor ulang.
- Peringatan `teks sama dengan soal #N` berarti soal serupa sudah ada di bank soal. Soal tetap diimpor; hapus salah satunya bila memang ganda.
- Di server produksi, lihat `docs/DEPLOY.md` §3.
