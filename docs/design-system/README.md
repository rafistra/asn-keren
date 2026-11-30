# ASN Keren

Sistem desain untuk **ASN Keren**, aplikasi latihan SKD (TWK, TIU, TKP) dengan simulasi CAT yang dibuat semirip mungkin dengan tes BKN. Penjelasnya: "Tryout SKD CPNS". Sumbernya §2.2 Ketentuan Desain & Design Token di `docs/PRD-asn-keren.md`. Nama token sama persis dengan CSS variable yang dipakai developer, mis. token `color-primary` menjadi `var(--color-primary)`.

> Status: **usulan awal**. Logo Arah A (Grid Nomor Soal) sudah dipilih. Palet biru–ungu masih menunggu konfirmasi pemilik produk (PRD Lampiran F no. 6). Nama "ASN Keren" belum dicek di PDKI, domain, dan media sosial.

## Prinsip

1. **Tenang seperti ruang ujian.** Layar CAT harus bebas gangguan: tanpa ilustrasi, tanpa animasi selain transisi status, dan satu warna aksi per layar. Peserta datang untuk berlatih, bukan untuk dihibur.
2. **Status selalu terbaca.** Terjawab, ragu-ragu, belum dijawab, memenuhi passing grade, dan belum memenuhi passing grade adalah informasi terpenting di aplikasi ini. Semuanya punya token sendiri, dan tidak pernah hanya dibedakan lewat warna.
3. **Jujur soal Premium.** Konten terkunci ditampilkan apa adanya, dengan gembok dan satu tombol "Buka Paket Premium". Tidak ada hitung mundur palsu atau desakan beli.

## Suara dan teks

- Bahasa Indonesia yang ramah dan percaya diri di beranda, media sosial, dan dasbor. Bahasa yang tenang dan lugas di Layar CAT dan pembahasan. Sapa peserta dengan "Anda".
- Tidak pernah memakai klaim "dijamin lolos" atau sejenisnya.
- Judul berupa frasa pendek ("Hasil Tryout", "Tryout untuk Anda"), bukan kalimat promosi.
- Label tombol memakai kata kerja spesifik: "Mulai Tryout", "Akhiri Tes", "Klaim Paket". Hindari "OK" atau "Submit".
- Pesan error menyebut apa yang terjadi dan apa yang bisa dilakukan, mis. "Nomor transaksi belum kami terima. Jika Anda baru saja membayar, tunggu 5 menit lalu coba lagi."
- Angka ditulis dengan format Indonesia: "Rp50.000", "1.205 peserta", "12,5%".

## Logo

**Mark:** grid 3×3 seperti panel nomor soal di Layar CAT. Delapan kotak terjawab berwarna `color-primary`, dan satu kotak di kanan atas berwarna `color-brand-amber` dengan sudut ragu-ragu. Gambarnya ada di grup aset **Logo**.

**Konstruksi (viewBox 96):** kotak 26 × 26 dengan sudut 6, jarak antarkotak 9. Sudut ragu-ragu berupa segitiga 12 × 12 di pojok kanan atas kotak oranye, berwarna latar.

**Wordmark:** "ASN Keren" dalam `text-wordmark` (Plus Jakarta Sans ExtraBold, tracking −2%). "ASN" memakai `color-text`, "Keren" memakai `color-primary`. Di latar gelap, keduanya memakai nilai tema gelap.

**Lockup horizontal:** mark di kiri, wordmark di kanan, dengan jarak 10px pada ukuran header (mark 32px, wordmark 21px). Tinggi mark ≈ 1,5× tinggi huruf kapital wordmark.

**Area aman:** di sekeliling logo, minimal selebar satu kotak grid (27% dari lebar mark).

**Ukuran:**

| Ukuran mark | Aturan |
|---|---|
| ≥ 32px | Dengan sudut ragu-ragu |
| 16–31px | Tanpa sudut ragu-ragu (`asn-keren-favicon.svg`). Kotak oranye tetap ada |
| < 16px | Jangan dipakai |

**Varian:**

- Warna di latar terang: `asn-keren-mark.svg`.
- Warna di latar gelap: `asn-keren-mark-gelap.svg`.
- Monokrom: `asn-keren-mark-mono.svg`. Kotak oranye diganti kotak garis.
- Ikon aplikasi: `asn-keren-ikon-aplikasi.svg`. Mark putih di atas `color-primary`, sudut 28 pada kanvas 120.

**Jangan:**

- Memutar, memiringkan, atau mengubah susunan grid.
- Mengganti kotak oranye dengan merah atau hijau, karena akan terbaca sebagai status salah atau terjawab.
- Menambahkan bayangan, gradasi, atau garis luar.
- Menggabungkan logo dengan Garuda, lambang KORPRI, segel, atau komposisi merah-putih. ASN Keren tidak berafiliasi dengan BKN atau KemenPAN-RB, dan logonya tidak boleh terlihat resmi.

## Warna

| Peran | Token | Aturan |
|---|---|---|
| Aksi utama | `color-primary`, teks `color-on-primary` | Satu tombol primer per layar. Juga untuk nomor soal yang sedang aktif. |
| Premium | `color-accent`, teks `color-on-signal` | Hanya badge Premium dan border kartu Premium. Tidak pernah dipakai untuk status. |
| Logo | `color-brand-amber` | Hanya kotak oranye di logo. |
| Status | `color-success`, `color-warning`, `color-danger`, `color-info`, teks `color-on-signal` | Setiap status punya arti tetap (lihat Status di Layar CAT). |
| Permukaan | `color-bg` (halaman), `color-surface` (kartu, panel, dialog), `color-border` (garis) | Kartu dipisahkan dengan border. Bayangan `shadow-sm` hanya pada kartu yang bisa diklik. |
| Teks | `color-text`, `color-text-muted` | Teks sekunder tetap ≥ 4,5:1 di kedua mode. |

**Mode gelap** didukung di semua layar, termasuk Layar CAT. Setiap token warna punya nilai Terang dan Gelap. Warna tidak pernah ditulis sebagai kode hex di luar token.

### Status di Layar CAT

| Status nomor soal | Token | Bentuk |
|---|---|---|
| Aktif | `color-primary` | Kotak terisi, angka `color-on-primary`, ring 2px |
| Terjawab | `color-success` | Kotak terisi, angka `color-on-signal` |
| Ragu-ragu | `color-warning` | Kotak terisi, angka `color-on-signal`, ditambah sudut segitiga kecil di kanan atas |
| Belum dijawab | `color-text-muted` | Hanya garis tepi 1px dengan `color-text-muted` (bukan `color-border`, yang terlalu pucat untuk kontrol), angka `color-text` |

`color-success` dan `color-warning` punya kecerahan yang mirip (kontras sama-sama 5,0:1 terhadap putih). Karena itu, ragu-ragu **wajib** memakai penanda bentuk tambahan, agar tetap bisa dibedakan oleh peserta dengan buta warna merah-hijau. Sudut yang sama dipakai di logo, sehingga merek dan aplikasi berbicara dengan bahasa yang sama.

## Tipografi

- `display` (Plus Jakarta Sans) hanya untuk wordmark, judul hero, dan judul seksi pemasaran.
- `sans` (Inter) untuk seluruh antarmuka.
- `mono` (JetBrains Mono) hanya untuk timer ujian dan nomor transaksi.
- Ketiganya dimuat dari Google Fonts.
- `text-question` (18/28) khusus untuk teks soal dan opsi jawaban. Soal dibaca lama, jadi ukurannya lebih besar dari `text-body`.
- Skor total di halaman Hasil memakai `text-h1`. Angka skor di tabel memakai `text-small` dengan `font-variant-numeric: tabular-nums`.

## Jarak, sudut, bayangan

- Skala jarak berbasis 4px: `space-1` sampai `space-12`. Padding kartu `space-6` di desktop dan `space-4` di mobile.
- `radius-sm` untuk input, nomor soal, dan badge. `radius-md` untuk kartu, tombol, dan baris opsi jawaban. `radius-lg` untuk dialog.
- `shadow-md` hanya untuk elemen yang melayang: dropdown, dialog, drawer.
- Lebar konten maksimum `content-max-width`. Di atas `bp-desktop`, panel nomor soal tampil tetap di kanan Layar CAT. Di bawahnya, panel menjadi drawer bawah.

## Ikon

Ikon garis 1,5px dengan ujung membulat, ukuran 16px di teks dan 20px di tombol, warna mengikuti teks di sekitarnya. Ikon tidak pernah menjadi satu-satunya pembawa arti: selalu ada label atau teks status di sebelahnya. Set ikonnya belum ditentukan; set bawaan library komponen di §2.1 PRD sudah cukup.

## Yang belum ada

- Wordmark dalam bentuk outline (SVG tanpa ketergantungan font). Sampai ada, wordmark dirender sebagai teks dengan Plus Jakarta Sans.
- Komponen. Komponen akan mengikuti library komponen yang dipilih di PRD §2.1 (usulan: shadcn/ui).
