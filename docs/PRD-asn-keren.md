# PRD — ASN Keren

| | |
|---|---|
| **Versi** | 1.0 |
| **Tanggal** | 30 November 2026 |
| **Penyusun** | Rafi |
| **Status** | Draft |
| **Pemilik Produk** | Rafi |

---

# 1. PENDAHULUAN

## 1.1 Latar Belakang

Setiap periode seleksi, banyak pelamar CPNS yang baru pertama kali mendaftar belum pernah melihat format Computer Assisted Test (CAT) BKN. Mereka belum tahu cara kerja timer, navigasi nomor soal, sistem penilaian per subtes, dan passing grade. Akibatnya, pengalaman pertama mereka dengan CAT sering terjadi justru di hari tes.

Selama ini pelamar berlatih dengan soal yang tersebar di buku, grup media sosial, dan berbagai aplikasi. Format soalnya tidak seragam dengan tes asli, pembahasannya tidak selalu ada, dan pelamar tidak bisa mengukur posisinya terhadap passing grade maupun terhadap pelamar lain. Informasi rekrutmen dan formasi juga harus dicari terpisah di situs resmi.

ASN Keren menyediakan simulasi CAT SKD (TWK, TIU, TKP) yang dibuat semirip mungkin dengan tes BKN, lengkap dengan pembahasan, modul belajar, ranking antarpeserta, info rekrutmen, dan cek formasi. Produk memakai model freemium: dua tryout gratis untuk mencoba, dan Paket Premium Rp50.000 yang berlaku 12 bulan untuk membuka seluruh konten. Pembayaran memakai Lynk.id, sehingga aplikasi tidak perlu menjalankan payment gateway sendiri.

## 1.2 Tujuan Produk

| No | Tujuan | Indikator Keberhasilan |
|---|---|---|
| 1 | Membuktikan model bisnis freemium | ≥ 5% Peserta Gratis mengklaim Paket Premium dalam 12 bulan pertama setelah rilis |
| 2 | Rilis pertama siap sebelum SKD CPNS 2026 (2–21 Februari 2027) | Aplikasi tayang paling lambat 18 Januari 2027 dengan lingkup rilis kilat; modul lain menyusul dalam ≤ 4 bulan sejak pengembangan dimulai [PERLU KONFIRMASI: rilis kilat sebelum SKD atau rilis penuh akhir Maret 2027] |

## 1.3 Peran Pengguna

| Peran | Kode | Deskripsi | Tipe |
|---|---|---|---|
| Pengunjung | PUB | Belum login. Bisa membuka beranda, info rekrutmen, cek formasi, dan halaman paket | Default |
| **Peserta Gratis** | GRT | Mendaftar sendiri lewat Google atau email. Bisa mengerjakan 2 tryout gratis, melihat skor, ranking, riwayat, dan contoh pembahasan | Auto (daftar sendiri) |
| **Peserta Premium** | PRM | Peserta Gratis yang berhasil mengklaim pembelian Paket Premium. Akses penuh ke seluruh tryout, pembahasan, modul belajar, dan analisis selama 12 bulan sejak aktivasi | Auto (klaim pembelian) |
| **Admin** | ADM | Mengelola soal, paket tryout, aturan CAT, modul belajar, info rekrutmen, formasi, transaksi, dan pengguna. Menayangkan konten setelah ditinjau | Manual (dibuat lewat seed) |

> **Catatan:**
> - GRT dan PRM adalah akun yang sama dengan status paket berbeda. Akun otomatis kembali menjadi GRT saat masa aktif Paket Premium habis. Riwayat tryout tetap tersimpan.
> - Satu akun peserta maksimal memiliki 2 sesi login aktif. Login di perangkat ketiga mengakhiri sesi yang paling lama tidak dipakai. Batas ini berlaku untuk semua akun peserta, bukan hanya PRM.
> - Admin tidak mengerjakan tryout dengan akun admin. Untuk menguji tampilan peserta, Admin memakai akun peserta terpisah.

## 1.4 Level Akses Konten

| Level | Siapa yang bisa akses | Tampil di listing |
|---|---|---|
| **Publik** | Semua orang, termasuk Pengunjung | Ya, untuk semua pengguna |
| **Peserta** | GRT, PRM | Ya, untuk semua pengguna. Pengunjung yang membuka konten diarahkan ke `/masuk` |
| **Premium** | PRM, kecuali soal yang ditandai **Contoh Pembahasan**, yang pembahasannya terbuka untuk GRT | Ya, untuk GRT dan PRM. Bagi GRT ditampilkan dengan ikon gembok dan tombol "Buka Paket Premium" |
| **Draf** | Hanya ADM | Tidak tampil di listing peserta atau publik, apa pun level aksesnya |

> Tabel ini satu-satunya sumber aturan akses. FR visibilitas di modul mana pun merujuk ke level di tabel ini, tidak mendefinisikan ulang.
>
> Pemetaan konten ke level: info rekrutmen, formasi, dan halaman paket → **Publik**. Tryout gratis, skor, ranking, dan riwayat → **Peserta**. Tryout premium, pembahasan lengkap, materi modul belajar, dan analisis kelemahan → **Premium**. Konten apa pun yang belum ditayangkan → **Draf**.

## 1.5 Business Requirements

| Kode BR | Kebutuhan Bisnis | Latar Belakang | Prio |
|---|---|---|---|
| **BR-001** | Tryout menyimulasikan CAT SKD BKN: subtes TWK, TIU, dan TKP, timer, navigasi nomor soal, tanda ragu-ragu, penilaian per subtes, dan passing grade | Pembeda utama produk terhadap aplikasi tryout lain (hasil diskusi ide, 30 November 2026) | Tinggi |
| **BR-002** | Komposisi soal, durasi, aturan penilaian, dan passing grade SKD dapat diubah Admin tanpa mengubah kode | Ketentuan SKD ditetapkan ulang lewat Keputusan MenPAN-RB setiap periode seleksi | Tinggi |
| **BR-003** | Model freemium: GRT mendapat 2 tryout gratis beserta contoh pembahasan. Paket Premium Rp50.000 berlaku 12 bulan sejak aktivasi dan membuka seluruh tryout, pembahasan, modul belajar, dan analisis | Paket gratis berfungsi untuk mencoba sebelum membeli. Sekali bayar cocok dengan pola belajar CPNS yang musiman (hasil diskusi ide, 30 November 2026) | Tinggi |
| **BR-004** | Pembayaran dilakukan di Lynk.id, dan Paket Premium diaktifkan saat peserta mengklaim nomor transaksi yang tercatat dari webhook Lynk.id | Tidak perlu payment gateway sendiri. Webhook Lynk.id tidak terdokumentasi membawa identitas pembeli, jadi pencocokan dilakukan lewat nomor transaksi | Tinggi |
| **BR-005** | Satu akun maksimal memiliki 2 sesi login aktif | Mencegah satu akun premium dipakai bersama, yang akan menekan konversi | Tinggi |
| **BR-006** | Konten (soal, pembahasan, materi) berstatus Draf sampai ditinjau dan ditayangkan Admin | Draf disusun dengan bantuan AI di luar aplikasi. Kunci jawaban yang salah di konten berbayar merusak kepercayaan | Tinggi |
| **BR-007** | Info rekrutmen dan cek formasi terbuka untuk publik tanpa login | Menarik pelamar baru ke aplikasi lewat informasi yang mereka cari | Sedang |
| **BR-008** | Peserta dapat melihat peringkatnya di antara peserta lain pada tryout yang sama | Menguatkan kesan kompetisi CAT dan memotivasi latihan ulang | Tinggi |

> Kolom **Ref BR** di tabel FR merujuk kode di tabel ini. FR tanpa Ref BR lahir dari kebutuhan teknis atau UX, dan itu wajar.

## 1.6 Daftar Modul

| Bab | Modul | Kode | Ringkasan | Prio |
|---|---|---|---|---|
| 3 | Autentikasi & Akun | AUT | Daftar dan masuk lewat Google atau email, verifikasi email, batas 2 sesi, pengaturan akun | Tinggi |
| 4 | Beranda & Dasbor | BRD | Halaman muka publik dan dasbor peserta (tryout tersedia, progres, status paket) | Tinggi |
| 5 | Tryout CAT | TRY | Daftar tryout, petunjuk, dan layar ujian CAT dengan timer, navigasi, ragu-ragu, autosave | Tinggi |
| 6 | Hasil, Pembahasan & Ranking | HSL | Skor per subtes terhadap passing grade, pembahasan, ranking per tryout, riwayat dan analisis kelemahan | Tinggi |
| 7 | Modul Belajar | MDL | Materi belajar per subtes TWK, TIU, dan TKP | Tinggi |
| 8 | Paket & Aktivasi | PKT | Halaman paket, tautan ke Lynk.id, penerimaan webhook, klaim nomor transaksi, masa aktif | Tinggi |
| 9 | Manajemen Konten | KON | Backoffice: bank soal (impor Excel dan editor), paket tryout, aturan CAT, modul belajar, alur Draf → Tayang | Tinggi |
| 10 | Info Rekrutmen | INF | Berita dan jadwal seleksi yang dikelola Admin | Tinggi |
| 11 | Cek Formasi | FRM | Pencarian formasi dari data yang diimpor Admin per periode | Sedang |

## 1.7 Peta Halaman & Route

| Route | Halaman | Akses | Modul |
|---|---|---|---|
| `/` | Beranda | PUB, GRT, PRM | BRD |
| `/syarat-ketentuan` | Syarat & Ketentuan | PUB, GRT, PRM | BRD |
| `/kebijakan-privasi` | Kebijakan Privasi | PUB, GRT, PRM | BRD |
| `/masuk` | Masuk | PUB | AUT |
| `/daftar` | Daftar | PUB | AUT |
| `/verifikasi-email` | Verifikasi Email | PUB, GRT | AUT |
| `/lupa-kata-sandi` | Lupa Kata Sandi | PUB | AUT |
| `/akun` | Akun & Perangkat | GRT, PRM | AUT |
| `/dasbor` | Dasbor Peserta | GRT, PRM | BRD |
| `/tryout` | Daftar Tryout | GRT, PRM | TRY |
| `/tryout/{id}` | Petunjuk Tryout | GRT, PRM | TRY |
| `/tryout/{id}/ujian` | Layar CAT | GRT, PRM | TRY |
| `/hasil/{sesiId}` | Hasil Tryout | GRT, PRM | HSL |
| `/hasil/{sesiId}/pembahasan` | Pembahasan | GRT (Contoh Pembahasan), PRM | HSL |
| `/tryout/{id}/ranking` | Ranking Tryout | GRT, PRM | HSL |
| `/riwayat` | Riwayat & Analisis | GRT, PRM | HSL |
| `/belajar` | Daftar Modul Belajar | GRT, PRM | MDL |
| `/belajar/{slug}` | Materi Modul | PRM | MDL |
| `/paket` | Paket Premium | PUB, GRT, PRM | PKT |
| `/paket/klaim` | Klaim Pembelian | GRT, PRM | PKT |
| `/info` | Info Rekrutmen | PUB, GRT, PRM | INF |
| `/info/{slug}` | Detail Info Rekrutmen | PUB, GRT, PRM | INF |
| `/formasi` | Cek Formasi | PUB, GRT, PRM | FRM |
| `/admin` | Dasbor Admin | ADM | KON |
| `/admin/soal` | Bank Soal | ADM | KON |
| `/admin/soal/impor` | Impor Soal | ADM | KON |
| `/admin/soal/{id}` | Editor Soal | ADM | KON |
| `/admin/tryout` | Kelola Paket Tryout | ADM | KON |
| `/admin/aturan-cat` | Aturan CAT | ADM | KON |
| `/admin/modul` | Kelola Modul Belajar | ADM | KON |
| `/admin/info` | Kelola Info Rekrutmen | ADM | INF |
| `/admin/formasi` | Impor Formasi | ADM | FRM |
| `/admin/transaksi` | Transaksi & Klaim | ADM | PKT |
| `/admin/pengguna` | Pengguna | ADM | AUT |

## 1.8 Glosarium

| Istilah | Definisi |
|---|---|
| SKD | Seleksi Kompetensi Dasar, tes CPNS yang berlaku untuk semua pelamar dan terdiri atas TWK, TIU, dan TKP. |
| CAT | Computer Assisted Test, sistem tes berbasis komputer yang dipakai BKN. |
| TWK | Tes Wawasan Kebangsaan: Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika, dan sejarah. |
| TIU | Tes Intelegensia Umum: kemampuan verbal, numerik, dan figural. |
| TKP | Tes Karakteristik Pribadi. Setiap opsi jawaban punya bobot nilai, bukan benar atau salah. |
| Passing grade | Nilai ambang batas minimum per subtes yang harus dicapai agar dinyatakan memenuhi syarat. |
| Aturan CAT | Set konfigurasi aktif berisi jumlah soal per subtes, durasi, aturan penilaian, dan passing grade, yang dikelola Admin. |
| Paket Tryout | Satu set soal SKD lengkap yang dikerjakan dalam satu sesi, berstatus Gratis atau Premium. |
| Sesi Tryout | Satu kali pengerjaan Paket Tryout oleh seorang peserta, dari mulai sampai selesai atau waktu habis. |
| Ragu-ragu | Tanda yang dipasang peserta pada nomor soal untuk ditinjau ulang sebelum mengakhiri tes. |
| Contoh Pembahasan | Soal pada tryout gratis yang pembahasannya ditandai Admin agar terbuka untuk GRT sebagai pemancing. |
| Paket Premium | Hak akses berbayar Rp50.000 yang berlaku 12 bulan sejak aktivasi. |
| Nomor Transaksi | Identitas transaksi Lynk.id (`refId` di webhook) yang diklaim peserta untuk mengaktifkan Paket Premium. |
| Draf / Tayang | Status konten. Draf hanya terlihat Admin. Tayang terlihat sesuai level aksesnya di §1.4. |

## 1.9 Di Luar Ruang Lingkup

Hal-hal berikut **tidak** dikerjakan pada versi ini:

- SKB dan seleksi PPPK. Bank soalnya berbeda per formasi atau jabatan, sehingga melipatgandakan kebutuhan konten.
- Aplikasi Android atau iOS native. Rilis pertama berupa web responsif yang dapat dipasang sebagai PWA.
- Integrasi API AI di dalam aplikasi. Draf soal, pembahasan, dan materi disusun Admin dengan AI di luar aplikasi, lalu dimasukkan lewat impor atau editor.
- Payment gateway sendiri, langganan bulanan, dan perpanjangan otomatis.
- Pencocokan pembelian otomatis lewat email pembeli Lynk.id.
- Sinkronisasi otomatis dengan SSCASN BKN, karena tidak tersedia API publik. Data formasi diimpor Admin.
- Forum diskusi, kelas live, dan chat dengan mentor.
- Peran penulis atau peninjau konten terpisah. Seluruh konten dikelola satu peran Admin.
- Ambang batas formasi khusus (cumlaude, diaspora, disabilitas, putra/putri Papua, olahragawan berprestasi) dan durasi 130 menit untuk pelamar disabilitas sensorik netra. Rilis pertama hanya menilai terhadap ambang batas kebutuhan umum [PERLU KONFIRMASI: dukungan formasi khusus]

---

# 2. ARSITEKTUR & KETENTUAN UMUM

## 2.1 Stack & Lingkungan

| Aspek | Ketentuan |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, React 19 |
| Library komponen | shadcn/ui dengan primitif Base UI dan Tailwind CSS v4. Kode komponen ada di repo dan theming lewat CSS variable, sehingga token §2.2 dan mode gelap terpetakan langsung |
| Backend | Next.js Route Handlers dan Server Actions dalam satu aplikasi, termasuk endpoint webhook Lynk.id. ORM Prisma |
| Basis Data | PostgreSQL 16 atau lebih baru |
| Autentikasi | Lokal (email + kata sandi, verifikasi email) dan Google OAuth. Sesi disimpan di basis data agar batas 2 sesi aktif bisa ditegakkan |
| Email transaksional | SMTP dari layanan hosting domain untuk verifikasi email, reset kata sandi, dan pengingat masa aktif. Domain pengirim wajib memiliki SPF, DKIM, dan DMARC agar email tidak masuk folder spam |
| Penyimpanan file | Disk VPS untuk gambar soal dan materi, dilayani lewat path `/uploads` |
| Hosting | VPS dengan Docker, reverse proxy dan HTTPS (Caddy atau Nginx), dan backup basis data harian. Spesifikasi awal 2 vCPU / 4 GB RAM untuk target NFR-007. Server berlokasi di Indonesia agar data pribadi tidak ditransfer ke luar negeri (UU PDP) [PERLU KONFIRMASI: penyedia dan lokasi VPS] |

## 2.2 Ketentuan Desain & Design Token

| Aspek | Ketentuan |
|---|---|
| Logo | Arah A · Grid Nomor Soal: mark grid 3×3 (delapan kotak `--color-primary`, satu kotak `--color-brand-amber` dengan sudut ragu-ragu) dan wordmark "ASN Keren" dalam `--font-display`. File SVG dan aturan pemakaiannya ada di Design System. Di header: mark 32px + wordmark 21px |
| Sumber desain | Token di bawah ini, dipetakan ke tema shadcn/ui, dan disimpan juga sebagai Design System "ASN Keren" (https://claude.ai/artifact/V2zTpz7jCg95pMYc8QBtN2). Mockup 6 layar kunci: https://claude.ai/artifact/5ZmUKSZVE8VTkGoRzCTMWG. Wireframe teks di bab modul tetap menjadi acuan utama. Palet sudah final. Nama ASN Keren sudah dicek di PDKI, domain, dan media sosial |
| Mode gelap | Didukung di semua layar, termasuk Layar CAT. Default mengikuti `prefers-color-scheme`, ada toggle di header, dan pilihan disimpan per pengguna (akun untuk peserta login, `localStorage` untuk Pengunjung) |
| Header | Sticky di halaman peserta dan publik: logo, menu, toggle mode, avatar. Di Layar CAT, header diganti bar ujian: nama tryout, sisa waktu, tombol "Akhiri Tes" |
| Grid kartu | 3 kolom desktop, 2 tablet, 1 mobile |

**Warna**

| Token | Terang | Gelap | Pemakaian |
|---|---|---|---|
| `--color-primary` | #1D4ED8 | #60A5FA | Tombol primer, tautan, nomor soal aktif |
| `--color-primary-hover` | #1E40AF | #93C5FD | Hover/pressed elemen primer |
| `--color-on-primary` | #FFFFFF | #0B1220 | Teks/ikon di atas `--color-primary` |
| `--color-accent` | #7C3AED | #A78BFA | Badge Premium, sorotan |
| `--color-brand-amber` | #F59E0B | #FBBF24 | Hanya kotak oranye di logo; bukan warna status atau teks |
| `--color-success` | #15803D | #4ADE80 | Nomor soal terjawab, lulus passing grade, toast sukses |
| `--color-warning` | #B45309 | #FBBF24 | Nomor soal ragu-ragu, sisa waktu ≤ 5 menit |
| `--color-danger` | #B91C1C | #F87171 | Error, aksi destruktif, di bawah passing grade |
| `--color-info` | #0369A1 | #38BDF8 | Informasi netral |
| `--color-on-signal` | #FFFFFF | #0B1220 | Teks/ikon di atas `--color-success`, `--color-warning`, `--color-danger`, `--color-info`, dan `--color-accent` |
| `--color-bg` | #FFFFFF | #0B1220 | Latar halaman |
| `--color-surface` | #F8FAFC | #111827 | Latar kartu, panel, dialog |
| `--color-border` | #E2E8F0 | #1F2937 | Garis tepi dan pemisah (dekoratif) |
| `--color-text` | #0F172A | #E5E7EB | Teks utama |
| `--color-text-muted` | #475569 | #9CA3AF | Teks sekunder, placeholder, garis tepi kontrol yang harus terlihat (input, nomor soal belum dijawab) |

**Tipografi**

| Token | Nilai (ukuran / line-height / weight) | Pemakaian |
|---|---|---|
| `--font-display` | Plus Jakarta Sans, Inter, system-ui, sans-serif | Wordmark, judul hero, dan judul seksi pemasaran; tidak dipakai di Layar CAT |
| `--font-sans` | Inter, system-ui, sans-serif | Seluruh teks antarmuka |
| `--font-mono` | JetBrains Mono, ui-monospace, monospace | Timer ujian, nomor transaksi |
| `--text-h1` | 32px / 40px / 700 | Judul halaman |
| `--text-h2` | 24px / 32px / 600 | Judul seksi |
| `--text-h3` | 20px / 28px / 600 | Judul kartu |
| `--text-body` | 16px / 24px / 400 | Teks isi |
| `--text-question` | 18px / 28px / 400 | Teks soal dan opsi jawaban di Layar CAT |
| `--text-small` | 14px / 20px / 400 | Label, isi tabel |
| `--text-caption` | 12px / 16px / 400 | Keterangan, metadata |

**Spacing, Radius, Shadow, Layout**

| Token | Nilai | Pemakaian |
|---|---|---|
| `--space-1` … `--space-12` | 4px · 8px · 12px · 16px · 24px · 32px · 48px | Skala jarak berbasis 4px |
| `--radius-sm` / `--radius-md` / `--radius-lg` | 4px / 8px / 12px | Input dan nomor soal / kartu / dialog |
| `--shadow-sm` / `--shadow-md` | 0 1px 2px rgb(0 0 0 / 0.06) / 0 4px 12px rgb(0 0 0 / 0.10) | Kartu / dropdown, dialog |
| `--content-max-width` | 1200px | Lebar maksimum konten |
| `--bp-tablet` / `--bp-desktop` | 768px / 1024px | Breakpoint |

## 2.3 Ketentuan Non-Fungsional

| Kode | Aspek | Ketentuan |
|---|---|---|
| NFR-001 | Performa | LCP ≤ 2,5 detik di jaringan 4G untuk halaman publik. Seluruh soal satu sesi dimuat saat ujian dimulai, sehingga perpindahan antarsoal di Layar CAT ≤ 200 ms tanpa permintaan ke server |
| NFR-002 | Keandalan ujian | Setiap jawaban disimpan ke server saat dipilih, dengan cadangan di `localStorage`. Waktu selesai sesi ditentukan server: koneksi putus atau halaman dimuat ulang tidak menghentikan atau mengulang timer, dan sesi bisa dilanjutkan selama waktunya belum habis |
| NFR-003 | Keamanan | HTTPS di semua halaman. Kata sandi di-hash dengan Argon2id atau bcrypt. Webhook Lynk.id diverifikasi lewat header `X-Lynk-Signature` (SHA-256 dari amount + refId + message_id + merchant key), dan merchant key disimpan di environment variable. Klaim nomor transaksi dibatasi 5 percobaan gagal per akun per jam. Aksi Admin tercatat di audit log |
| NFR-004 | Ketersediaan | Uptime ≥ 99% per bulan. Backup basis data harian dengan retensi 14 hari. Maintenance terjadwal (FR-KON-009): Selasa atau Rabu 02.00–04.00 WITA, maks. 60 menit, maks. sekali seminggu; selama Ramadan 10.00–12.00 WITA; tidak ada maintenance terjadwal dari 14 hari sebelum SKD sampai SKD selesai (19 Januari – 21 Februari 2027) kecuali perbaikan darurat keamanan [PERLU KONFIRMASI: jendela maintenance, validasi dengan data pemakaian] |
| NFR-005 | Aksesibilitas | WCAG 2.1 AA. Kontras teks ≥ 4,5:1 di mode terang dan gelap. Layar CAT dapat dioperasikan penuh dengan keyboard |
| NFR-006 | Kompatibilitas | Dua versi terakhir Chrome, Edge, Firefox, dan Safari, serta Chrome Android. Lebar layar 360px–1920px. Dapat dipasang sebagai PWA |
| NFR-007 | Kapasitas | 500 peserta mengerjakan tryout bersamaan tanpa penurunan waktu respons di atas target NFR-001. Divalidasi lewat uji beban sebelum rilis |

## 2.4 Pola Interaksi Baku

Berlaku di seluruh modul kecuali dinyatakan lain:

- **State kosong:** ikon garis + judul + subjudul satu kalimat + tombol CTA bila ada aksi lanjutan, di tengah area konten.
- **State memuat:** skeleton yang mengikuti bentuk konten (kartu, baris tabel). Spinner hanya di dalam tombol yang sedang memproses.
- **State error:** alert berlatar `--color-danger` di atas konten, berisi pesan dan tombol "Coba Lagi" yang mengulang permintaan terakhir. Isian form tidak hilang.
- **Konfirmasi aksi destruktif:** dialog modal dengan judul berupa pertanyaan, penjelasan akibatnya, tombol sekunder "Batal", dan tombol primer berlatar `--color-danger` dengan label aksi spesifik (mis. "Hapus Soal").
- **Notifikasi berhasil:** toast berlatar `--color-success` selama 4 detik, di kanan atas pada desktop dan di bawah tengah pada mobile.
- **Paginasi:** 20 item per halaman, dengan kontrol "Sebelumnya", nomor halaman, dan "Berikutnya" di bawah daftar. Di mobile hanya "Sebelumnya" dan "Berikutnya".

---

# 3. MODUL: Autentikasi & Akun

## 3.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-AUT-001** | Sebagai **Pengunjung**, saya ingin mendaftar dengan akun Google agar bisa langsung mencoba tryout tanpa mengisi form. | FR-AUT-001 |
| **US-AUT-002** | Sebagai **Pengunjung**, saya ingin mendaftar dengan email dan kata sandi agar tetap bisa memakai aplikasi tanpa akun Google. | FR-AUT-002, FR-AUT-003 |
| **US-AUT-003** | Sebagai **Pengunjung**, saya ingin masuk ke akun saya agar riwayat tryout dan status paket saya terbaca. | FR-AUT-004, FR-AUT-012 |
| **US-AUT-004** | Sebagai **Pengunjung**, saya ingin mengatur ulang kata sandi yang terlupa agar tidak kehilangan akses ke akun. | FR-AUT-005 |
| **US-AUT-005** | Sebagai **Peserta Premium**, saya ingin melihat dan mengeluarkan perangkat yang sedang masuk agar bisa berpindah perangkat tanpa menunggu sesi lama habis. | FR-AUT-006, FR-AUT-007 |
| **US-AUT-006** | Sebagai **Peserta Gratis**, saya ingin mengubah nama, kata sandi, dan mode tampilan agar akun sesuai kebutuhan saya. | FR-AUT-008 |
| **US-AUT-007** | Sebagai **Peserta Gratis**, saya ingin keluar dari akun agar akun saya aman saat memakai perangkat bersama. | FR-AUT-009 |
| **US-AUT-008** | Sebagai **Admin**, saya ingin mencari pengguna dan melihat status akun serta paketnya agar bisa membantu peserta yang melapor kendala. | FR-AUT-010 |
| **US-AUT-009** | Sebagai **Admin**, saya ingin menonaktifkan akun yang menyalahgunakan aplikasi agar akun tersebut tidak bisa dipakai lagi. | FR-AUT-011 |
| **US-AUT-010** | Sebagai **Admin**, saya ingin mengunduh atau menghapus data seorang peserta atas permintaannya agar hak subjek data menurut UU PDP terpenuhi dalam 3 × 24 jam. | FR-AUT-013. Permintaan masuk lewat email privasi |

## 3.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-AUT-001** | **Daftar & Masuk dengan Google** | Pengunjung mendaftar atau masuk memakai akun Google lewat OAuth. | • Tombol "Lanjutkan dengan Google" tampil di `/masuk` dan `/daftar`<br>• Jika email Google belum terdaftar → akun GRT dibuat dengan nama dan email dari Google, email dianggap terverifikasi, lalu redirect ke `/dasbor`<br>• Jika email Google sudah terdaftar lewat email + kata sandi → Google ditautkan ke akun yang sama dan pengguna masuk ke akun itu, tanpa membuat akun ganda<br>• Jika pengguna membatalkan di layar Google → kembali ke halaman asal dengan pesan "Masuk dengan Google dibatalkan."<br>• Jika Google gagal merespons → state error §2.4 dengan pesan "Tidak dapat terhubung ke Google. Coba lagi atau masuk dengan email." | — | Tinggi |
| **FR-AUT-002** | **Daftar dengan Email** | Pengunjung membuat akun dengan nama, email, dan kata sandi. | • Field: Nama Lengkap (wajib, 3–100 karakter), Email (wajib, format email valid), Kata Sandi (wajib, minimal 8 karakter dan memuat huruf serta angka, dengan tombol tampilkan/sembunyikan)<br>• Checkbox wajib: "Saya menyetujui Syarat & Ketentuan dan Kebijakan Privasi", dengan tautan ke `/syarat-ketentuan` dan `/kebijakan-privasi`<br>• Validasi dijalankan saat field kehilangan fokus, dan pesan tampil di bawah field<br>• Tombol "Daftar" disabled selama ada field wajib yang belum valid atau checkbox belum dicentang<br>• Jika email sudah terdaftar → pesan di bawah field Email: "Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa Kata Sandi."<br>• Jika berhasil → akun GRT dibuat dengan status belum terverifikasi, email verifikasi dikirim (FR-AUT-003), redirect ke `/verifikasi-email`<br>• Jika gagal karena server → state error §2.4, isian form tidak hilang | — | Tinggi |
| **FR-AUT-003** | **Verifikasi Email** | Akun yang mendaftar lewat email wajib memverifikasi alamat emailnya. | • Email verifikasi berjudul "Verifikasi email akun ASN Keren Anda" dan berisi tombol "Verifikasi Email". Tautannya berlaku 24 jam dan hanya bisa dipakai sekali<br>• Jika tautan valid → akun terverifikasi, pengguna otomatis masuk, redirect ke `/dasbor`, toast "Email berhasil diverifikasi."<br>• Jika tautan kedaluwarsa atau sudah dipakai → `/verifikasi-email` menampilkan "Tautan verifikasi tidak berlaku lagi." dan tombol "Kirim Ulang Email"<br>• Tombol "Kirim Ulang Email" disabled 60 detik setelah ditekan, dengan label hitung mundur "Kirim ulang dalam 59 dtk". Maksimal 5 kali per jam; setelah itu: "Batas pengiriman tercapai. Coba lagi dalam 1 jam."<br>• Akun yang belum terverifikasi tetap bisa masuk, tetapi tidak bisa memulai tryout dan tidak bisa mengklaim pembelian (RB-AUT-002) | — | Tinggi |
| **FR-AUT-004** | **Masuk dengan Email** | Pengguna masuk dengan email dan kata sandi. | • Field Email dan Kata Sandi. Tombol "Masuk" disabled sebelum keduanya terisi<br>• Jika email atau kata sandi salah → "Email atau kata sandi salah." tanpa menyebut mana yang salah<br>• Jika 5 kali gagal dalam 15 menit untuk email yang sama → percobaan masuk dikunci 15 menit dengan pesan "Terlalu banyak percobaan. Coba lagi dalam 15 menit."<br>• Jika akun dinonaktifkan → "Akun Anda dinonaktifkan. Hubungi kami di bantuan@<domain> untuk informasi lebih lanjut." [PERLU KONFIRMASI: domain resmi]<br>• Jika berhasil → redirect ke route pada parameter `?next=`. Default: GRT/PRM ke `/dasbor`, ADM ke `/admin`<br>• Sesi berakhir setelah 30 hari tanpa aktivitas (RB-AUT-004) | — | Tinggi |
| **FR-AUT-005** | **Lupa Kata Sandi** | Pengguna mengatur ulang kata sandi lewat tautan yang dikirim ke email. | • Field Email dan tombol "Kirim Tautan Reset"<br>• Setelah dikirim, pesan selalu sama, apa pun hasilnya: "Jika email terdaftar, tautan reset telah dikirim. Periksa kotak masuk atau folder spam."<br>• Tautan berlaku 60 menit, hanya bisa dipakai sekali, dan membuka form "Kata Sandi Baru" di `/lupa-kata-sandi` dengan aturan kata sandi seperti FR-AUT-002<br>• Jika tautan kedaluwarsa → "Tautan reset tidak berlaku lagi. Minta tautan baru." beserta form email<br>• Jika berhasil → semua sesi aktif akun diakhiri, redirect ke `/masuk` dengan toast "Kata sandi berhasil diubah. Silakan masuk."<br>• Akun yang hanya terdaftar lewat Google tetap menerima tautan; form ini sekaligus menjadi cara membuat kata sandi pertama | — | Tinggi |
| **FR-AUT-006** | **Batas 2 Sesi Aktif** | Satu akun peserta maksimal memiliki 2 sesi login aktif. | • Saat login berhasil dan akun sudah punya 2 sesi aktif → sesi dengan aktivitas terakhir paling lama diakhiri otomatis<br>• Pada permintaan berikutnya, perangkat yang sesinya diakhiri diarahkan ke `/masuk` dengan pesan "Anda keluar karena akun ini masuk di perangkat lain."<br>• Jika perangkat itu sedang mengerjakan tryout → jawaban yang sudah tersimpan tetap ada dan timer server tetap berjalan (NFR-002). Sesi tryout bisa dilanjutkan setelah masuk lagi selama waktunya belum habis<br>• Berlaku untuk akun GRT dan PRM, sesuai catatan §1.3. Akun ADM tidak dibatasi | BR-005 | Tinggi |
| **FR-AUT-007** | **Daftar Perangkat Aktif** | Peserta melihat sesi yang aktif dan bisa mengeluarkan perangkat lain. | • Tab "Perangkat" di `/akun` menampilkan setiap sesi aktif: nama browser dan sistem operasi (dari user agent), waktu aktivitas terakhir, dan label "Perangkat ini" untuk sesi yang sedang dipakai<br>• Tombol "Keluarkan" tampil pada sesi selain "Perangkat ini"<br>• Klik "Keluarkan" → dialog §2.4 berjudul "Keluarkan perangkat ini?" dengan tombol "Keluarkan" → sesi diakhiri, daftar diperbarui tanpa reload, toast "Perangkat berhasil dikeluarkan." | BR-005 | Sedang |
| **FR-AUT-008** | **Pengaturan Akun** | Peserta mengubah profil, kata sandi, dan preferensi mode tampilan. | • Tab "Profil": Nama Lengkap (dapat diubah, aturan seperti FR-AUT-002) dan Email (hanya baca)<br>• Tab "Keamanan" untuk akun yang punya kata sandi: field Kata Sandi Saat Ini, Kata Sandi Baru, dan tombol "Ubah Kata Sandi". Untuk akun Google tanpa kata sandi: field Kata Sandi Baru dan tombol "Buat Kata Sandi"<br>• Jika kata sandi saat ini salah → pesan di bawah field: "Kata sandi saat ini salah."<br>• Jika ubah kata sandi berhasil → sesi lain diakhiri, sesi saat ini tetap aktif, toast "Kata sandi berhasil diubah."<br>• Pilihan Mode Tampilan: "Terang", "Gelap", "Ikuti Sistem" (default). Langsung diterapkan tanpa reload, disimpan di akun, dan berlaku di semua perangkat (§2.2)<br>• Simpan profil berhasil → toast "Perubahan disimpan." | — | Sedang |
| **FR-AUT-009** | **Keluar** | Peserta mengakhiri sesi di perangkat yang sedang dipakai. | • Menu avatar di header memuat item "Keluar"<br>• Klik "Keluar" → sesi diakhiri tanpa dialog konfirmasi, redirect ke `/`<br>• Item "Keluar" tidak tersedia di Layar CAT, karena header diganti bar ujian (§2.2) | — | Tinggi |
| **FR-AUT-010** | **Kelola Pengguna** | Admin mencari pengguna dan melihat detail akun serta paketnya. | • `/admin/pengguna` menampilkan tabel dengan kolom: Nama, Email, Metode Masuk ("Google", "Email", "Keduanya"), Status Paket ("Gratis" atau "Premium s.d. DD-MM-YYYY"), Terverifikasi ("Ya"/"Tidak"), Tanggal Daftar, Status Akun ("Aktif"/"Nonaktif")<br>• Kolom pencarian "Cari nama atau email" memfilter hasil 300 ms setelah berhenti mengetik<br>• Filter Status Paket (Semua, Gratis, Premium) dan Status Akun (Semua, Aktif, Nonaktif). Urutan default: Tanggal Daftar terbaru. Paginasi §2.4<br>• Klik baris → panel detail di sisi kanan memuat data baris, jumlah sesi aktif, dan daftar nomor transaksi yang pernah diklaim beserta tanggalnya (modul PKT)<br>• Jika hasil pencarian kosong → state kosong §2.4: "Pengguna tidak ditemukan" / "Coba kata kunci lain." | — | Sedang |
| **FR-AUT-011** | **Nonaktifkan & Aktifkan Akun** | Admin menonaktifkan atau mengaktifkan kembali akun peserta. | • Panel detail memuat tombol "Nonaktifkan Akun" untuk akun aktif<br>• Klik → dialog destruktif §2.4: judul "Nonaktifkan akun ini?", penjelasan "Peserta tidak bisa masuk dan semua sesinya diakhiri. Masa aktif paket tetap berjalan.", tombol "Nonaktifkan"<br>• Jika dikonfirmasi → status menjadi Nonaktif, semua sesi akun diakhiri, toast "Akun dinonaktifkan."<br>• Untuk akun nonaktif, tombolnya berganti "Aktifkan Kembali" tanpa dialog, toast "Akun diaktifkan kembali."<br>• Tombol tidak tampil pada akun Admin yang sedang masuk<br>• Setiap perubahan status tercatat di audit log (NFR-003) | — | Sedang |
| **FR-AUT-012** | **Proteksi Route per Peran** | Akses ke route dibatasi sesuai kolom Akses di §1.7. | • Route untuk GRT/PRM yang dibuka Pengunjung → redirect ke `/masuk?next=<route asal>`<br>• Route `/admin` dan turunannya yang dibuka selain ADM → halaman 404 "Halaman tidak ditemukan", tanpa petunjuk bahwa backoffice ada<br>• `/masuk` dan `/daftar` yang dibuka pengguna yang sudah masuk → redirect ke `/dasbor` (ADM ke `/admin`)<br>• Route PRM yang dibuka GRT tidak di-redirect. Halamannya menampilkan konten terkunci sesuai level **Premium** §1.4 | — | Tinggi |
| **FR-AUT-013** | **Hak Subjek Data** | Admin memenuhi permintaan salinan data dan penghapusan akun dari peserta. | • Panel detail di `/admin/pengguna` memuat tombol "Unduh Data Peserta" dan "Hapus Akun"<br>• "Unduh Data Peserta" menghasilkan file JSON berisi data akun, riwayat sesi dan skor, jawaban, progres modul, status paket, dan nomor transaksi yang diklaim, tanpa hash kata sandi. Aksi tercatat di audit log<br>• "Hapus Akun" membuka dialog destruktif §2.4 berjudul "Hapus akun dan data peserta ini?" dengan kolom konfirmasi berisi email peserta. Tombol "Hapus Permanen" aktif hanya jika email cocok<br>• Jika dikonfirmasi: semua sesi login diakhiri; nama, email, akun Google, dan progres dihapus; sesi tryout dianonimkan sehingga statistik ranking tetap utuh dan nama tampil sebagai "Peserta"; transaksi Lynk.id tetap disimpan tanpa tautan ke identitas; toast "Akun dan data peserta telah dihapus."<br>• Penghapusan selesai paling lambat 30 hari setelah permintaan, termasuk dari cadangan (retensi 14 hari) | — | Tinggi |

## 3.3 Wireframe

> **Wireframe: Masuk (`/masuk`)**
>
> **Layout**
> - Satu kolom di tengah, kartu lebar maksimum 420px, latar `--color-bg`, kartu `--color-surface` dengan `--radius-lg` dan `--shadow-sm`
> - Header publik versi ringkas: logo (tautan ke `/`) dan toggle mode tampilan
>
> **Komponen**
> - Judul "Masuk ke ASN Keren" (`--text-h2`)
> - Tombol "Lanjutkan dengan Google" selebar kartu, gaya sekunder dengan ikon Google
> - Pemisah bertuliskan "atau"
> - Field Email (email, wajib)
> - Field Kata Sandi (password, wajib) dengan ikon tampilkan/sembunyikan
> - Tautan "Lupa kata sandi?" rata kanan di bawah field Kata Sandi → `/lupa-kata-sandi`
> - Tombol primer "Masuk" selebar kartu
> - Teks "Belum punya akun?" dengan tautan "Daftar" → `/daftar`, meneruskan parameter `?next=` bila ada
>
> **Behavior**
> - Pesan dari redirect (mis. "Anda keluar karena akun ini masuk di perangkat lain.") tampil sebagai alert `--color-info` di atas judul
> - Error masuk (FR-AUT-004) tampil sebagai alert `--color-danger` di atas field Email, dan field Kata Sandi dikosongkan
> - Saat "Masuk" diproses, tombol menampilkan spinner dan disabled

> **Wireframe: Daftar (`/daftar`)**
>
> **Layout**
> - Sama dengan `/masuk`: kartu tengah lebar maksimum 420px
>
> **Komponen**
> - Judul "Buat Akun Gratis" dan subjudul "Coba 2 tryout SKD gratis, tanpa kartu kredit." (`--color-text-muted`)
> - Tombol "Lanjutkan dengan Google", lalu pemisah "atau"
> - Field Nama Lengkap (teks, wajib), Email (email, wajib), Kata Sandi (password, wajib, dengan ikon tampilkan/sembunyikan dan petunjuk "Minimal 8 karakter, memuat huruf dan angka")
> - Checkbox Syarat & Ketentuan (FR-AUT-002), tautannya membuka halaman di tab baru
> - Tombol primer "Daftar" selebar kartu
> - Teks "Sudah punya akun?" dengan tautan "Masuk" → `/masuk`
>
> **Behavior**
> - Petunjuk kata sandi berubah menjadi `--color-success` setelah syarat terpenuhi
> - Tombol "Daftar" disabled sampai semua syarat FR-AUT-002 terpenuhi
> - Jika berhasil → redirect ke `/verifikasi-email`

> **Wireframe: Verifikasi Email (`/verifikasi-email`)**
>
> **Layout**
> - Kartu tengah lebar maksimum 420px, isi rata tengah
>
> **Komponen**
> - Ikon amplop
> - Judul "Periksa Email Anda"
> - Teks "Kami mengirim tautan verifikasi ke" diikuti email pengguna dalam huruf tebal
> - Teks bantuan "Tidak menerima email? Periksa folder spam." (`--color-text-muted`)
> - Tombol sekunder "Kirim Ulang Email"
> - Tautan "Ganti email" → keluar dari akun belum terverifikasi lalu ke `/daftar`
>
> **Behavior**
> - Jika dibuka dari tautan yang tidak berlaku → judul berganti menjadi "Tautan verifikasi tidak berlaku lagi." (FR-AUT-003)
> - Hitung mundur dan batas pengiriman ulang sesuai FR-AUT-003
> - Jika dibuka akun yang sudah terverifikasi → redirect ke `/dasbor`

> **Wireframe: Lupa Kata Sandi (`/lupa-kata-sandi`)**
>
> **Layout**
> - Kartu tengah lebar maksimum 420px dengan dua keadaan: Minta Tautan dan Kata Sandi Baru (bila ada parameter `?token=`)
>
> **Komponen**
> - Keadaan Minta Tautan: judul "Lupa Kata Sandi", teks "Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.", field Email (wajib), tombol primer "Kirim Tautan Reset", tautan "Kembali ke halaman masuk" → `/masuk`
> - Keadaan Kata Sandi Baru: judul "Buat Kata Sandi Baru", field Kata Sandi Baru (password, wajib, dengan petunjuk seperti `/daftar`), tombol primer "Simpan Kata Sandi"
>
> **Behavior**
> - Setelah "Kirim Tautan Reset" → form diganti pesan netral FR-AUT-005. Tombol bisa ditekan lagi setelah 60 detik
> - Token yang tidak berlaku → keadaan Minta Tautan dengan alert "Tautan reset tidak berlaku lagi. Minta tautan baru."
> - Jika "Simpan Kata Sandi" berhasil → redirect ke `/masuk` dengan toast FR-AUT-005

> **Wireframe: Akun & Perangkat (`/akun`)**
>
> **Layout**
> - Header peserta sticky. Konten satu kolom dengan lebar maksimum 720px
> - Judul halaman "Akun Saya", diikuti tab horizontal: Profil, Keamanan, Perangkat. Tab aktif tersimpan di URL (`?tab=perangkat`)
>
> **Komponen**
> - Tab Profil: field Nama Lengkap, field Email (disabled), pilihan Mode Tampilan berupa segmented control "Terang", "Gelap", "Ikuti Sistem", dan tombol primer "Simpan Perubahan"
> - Tab Keamanan: form ubah atau buat kata sandi (FR-AUT-008)
> - Tab Perangkat: teks "Akun Anda bisa masuk di maksimal 2 perangkat sekaligus.", lalu daftar kartu sesi berisi ikon perangkat, "Chrome di Android", "Aktif 5 menit lalu", badge "Perangkat ini" atau tombol sekunder "Keluarkan"
>
> **Behavior**
> - Tombol "Simpan Perubahan" disabled sampai ada perubahan pada Nama Lengkap
> - Mode Tampilan diterapkan langsung saat dipilih, tanpa menunggu tombol simpan
> - Mengeluarkan perangkat sesuai FR-AUT-007

> **Wireframe: Pengguna (`/admin/pengguna`)**
>
> **Layout**
> - Kerangka backoffice: sidebar navigasi admin 240px di kiri dan konten di kanan (lihat sketsa kerangka admin di modul KON)
> - Panel detail muncul dari kanan dengan lebar 400px di atas konten. Di tablet ke bawah, panel tampil layar penuh
>
> **Komponen**
> - Judul "Pengguna" dan jumlah total ("1.240 pengguna")
> - Baris filter: kolom pencarian "Cari nama atau email", dropdown Status Paket, dropdown Status Akun
> - Tabel dengan kolom sesuai FR-AUT-010. Status Paket ditampilkan sebagai badge: Premium memakai `--color-accent`, Gratis memakai `--color-border`
> - Paginasi §2.4
> - Panel detail: nama, email, metode masuk, status paket dan tanggal berakhirnya, jumlah sesi aktif, daftar transaksi yang diklaim (Nomor Transaksi dengan `--font-mono`, tanggal klaim), tombol "Nonaktifkan Akun" atau "Aktifkan Kembali", serta bagian "Data Pribadi" berisi tombol "Unduh Data Peserta" dan "Hapus Akun" berwarna `--color-danger` (FR-AUT-013)
>
> **Behavior**
> - Pencarian dan filter memperbarui tabel tanpa reload, dan nilainya tersimpan di URL
> - Klik baris membuka panel. Klik di luar panel atau tombol tutup menutupnya
> - Aksi status akun sesuai FR-AUT-011

## 3.4 Aturan Bisnis Modul

| Kode | Aturan | Konsekuensi |
|---|---|---|
| RB-AUT-001 | Satu alamat email hanya untuk satu akun. Masuk dengan Google dan dengan email + kata sandi pada email yang sama berarti akun yang sama | Pendaftaran dengan email yang sudah ada ditolak (FR-AUT-002). Google ditautkan ke akun yang ada (FR-AUT-001) |
| RB-AUT-002 | Akun dengan email belum terverifikasi tidak dapat memulai tryout dan tidak dapat mengklaim pembelian | Tombol "Mulai Tryout" dan "Klaim" diganti banner "Verifikasi email Anda untuk melanjutkan." dengan tombol "Kirim Ulang Email" |
| RB-AUT-003 | Maksimal 2 sesi aktif per akun peserta | Sesi terlama diakhiri otomatis saat login ketiga (FR-AUT-006) |
| RB-AUT-004 | Sesi berakhir setelah 30 hari tanpa aktivitas | Pengguna diarahkan ke `/masuk` pada permintaan berikutnya |

## 3.5 Ketergantungan

- Bergantung pada: Google OAuth, layanan SMTP (§2.1)
- Menjadi prasyarat bagi: semua modul yang membutuhkan login (BRD dasbor, TRY, HSL, MDL, PKT, KON)

# 4. MODUL: Beranda & Dasbor

## 4.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-BRD-001** | Sebagai **Pengunjung**, saya ingin memahami apa yang ditawarkan aplikasi beserta harganya di beranda agar bisa memutuskan untuk mendaftar. | FR-BRD-001, FR-BRD-005 |
| **US-BRD-002** | Sebagai **Pengunjung**, saya ingin membaca syarat & ketentuan serta kebijakan privasi agar tahu hak dan kewajiban saya sebelum mendaftar atau membayar. | FR-BRD-002 |
| **US-BRD-003** | Sebagai **Peserta Gratis**, saya ingin dasbor menunjukkan tryout yang bisa saya kerjakan dan skor terakhir saya agar tahu langkah berikutnya. | FR-BRD-003 |
| **US-BRD-004** | Sebagai **Peserta Premium**, saya ingin melihat sampai kapan paket saya aktif agar bisa memperpanjang tepat waktu. | FR-BRD-004 |

## 4.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-BRD-001** | **Beranda Publik** | Halaman muka yang menjelaskan produk dan mengarahkan pengunjung untuk mendaftar. | • Hero: judul "Latihan SKD dengan Simulasi CAT seperti Tes Asli", subjudul "TWK, TIU, dan TKP lengkap dengan timer, penilaian, dan passing grade terbaru.", tombol primer "Coba Tryout Gratis" dan tombol sekunder "Lihat Paket Premium" → `/paket`<br>• Jika Pengunjung → "Coba Tryout Gratis" mengarah ke `/daftar`. Jika sudah masuk → ke `/tryout`<br>• Seksi "Kenapa ASN Keren": 4 kartu, yaitu "Simulasi CAT", "Pembahasan Lengkap", "Ranking Peserta", "Modul Belajar"<br>• Seksi harga: kartu "Gratis" (2 tryout, skor & ranking, contoh pembahasan) dan kartu "Premium Rp50.000 / 12 bulan" (sesuai FR-PKT-001)<br>• Seksi "Info Rekrutmen Terbaru": 3 info Tayang terbaru dari modul INF dan tautan "Lihat Semua" → `/info`. Jika belum ada info → seksi disembunyikan<br>• Seksi ajakan cek formasi dengan tombol "Cek Formasi" → `/formasi`<br>• Seksi FAQ berisi 6 pertanyaan dalam accordion, isinya di `content/faq.md`; pertanyaan pertama terbuka secara default<br>• Footer: tautan Syarat & Ketentuan, Kebijakan Privasi, email bantuan, dan teks "ASN Keren tidak berafiliasi dengan BKN atau KemenPAN-RB." | BR-007 | Tinggi |
| **FR-BRD-002** | **Halaman Legal** | Halaman statis Syarat & Ketentuan dan Kebijakan Privasi. | • `/syarat-ketentuan` dan `/kebijakan-privasi` menampilkan judul, tanggal berlaku, dan isi dokumen<br>• Isi disimpan sebagai file Markdown di repo dan dirender ke HTML<br>• Syarat & Ketentuan memuat ketentuan Paket Premium: harga, masa aktif 12 bulan sejak aktivasi, cara aktivasi lewat nomor transaksi, batas 2 perangkat, dan kebijakan pengembalian dana. Draf ada di `content/legal/` dan wajib ditinjau konsultan hukum sebelum rilis<br>• Kebijakan Privasi memuat isi yang diwajibkan UU 27/2022 dan PP 33/2026: identitas pengendali, data yang dikumpulkan, tujuan dan dasar pemrosesan, pihak penerima, transfer ke luar negeri, masa simpan, hak subjek data, waktu tanggap 3 × 24 jam, dan pemberitahuan kegagalan pelindungan data [PERLU KONFIRMASI: identitas pengelola dan kebijakan pengembalian dana] | — | Tinggi |
| **FR-BRD-003** | **Dasbor Peserta** | Halaman awal peserta setelah masuk. | • Sapaan "Halo, " diikuti nama depan peserta<br>• Jika ada Sesi Tryout yang sedang berjalan → kartu sorotan "Tryout belum selesai" berisi nama tryout, sisa waktu, dan tombol primer "Lanjutkan" → `/tryout/{id}/ujian`<br>• Kartu "Skor Terakhir": total dan skor per subtes dari sesi terakhir yang selesai, berwarna `--color-success` atau `--color-danger` terhadap passing grade, dengan tautan "Lihat Hasil" → `/hasil/{sesiId}`<br>• Jika belum pernah tryout → kartu "Skor Terakhir" diganti state kosong §2.4: "Belum ada tryout" / "Mulai dari tryout gratis untuk mengukur kemampuan awal Anda." / tombol "Mulai Tryout"<br>• Daftar "Tryout untuk Anda": maksimal 3 tryout yang belum pernah dikerjakan, urut sesuai urutan Admin, dengan tautan "Lihat Semua" → `/tryout`<br>• Kartu status paket sesuai FR-BRD-004<br>• Jika email belum terverifikasi → banner RB-AUT-002 di bagian paling atas | — | Tinggi |
| **FR-BRD-004** | **Status Paket di Dasbor** | Menampilkan status paket dan masa aktifnya. | • GRT: kartu "Paket Gratis" dengan teks "Buka 10 tryout premium, pembahasan lengkap, dan modul belajar." dan tombol "Buka Paket Premium" → `/paket`<br>• PRM: kartu "Premium aktif s.d. DD Bulan YYYY" dengan badge `--color-accent`<br>• Jika masa aktif tinggal ≤ 7 hari → banner `--color-warning` di atas dasbor: "Paket Premium Anda berakhir dalam N hari. Perpanjang agar akses tidak terputus.", dengan tombol "Perpanjang" → `/paket`<br>• Setelah masa aktif berakhir → kartu kembali ke tampilan GRT | BR-003 | Tinggi |
| **FR-BRD-005** | **Header & Navigasi Global** | Header yang sama di semua halaman publik dan peserta, kecuali Layar CAT. | • Pengunjung: logo, menu "Info Rekrutmen", "Cek Formasi", "Paket", toggle mode, tombol sekunder "Masuk", tombol primer "Daftar Gratis"<br>• Peserta: logo (→ `/dasbor`), menu "Dasbor", "Tryout", "Belajar", "Riwayat", "Info Rekrutmen", "Cek Formasi", toggle mode, avatar dengan badge "Premium" untuk PRM<br>• Menu avatar: "Akun Saya" → `/akun`, "Paket Saya" → `/paket`, "Keluar" (FR-AUT-009)<br>• Di bawah `--bp-desktop`, menu dilipat ke drawer yang dibuka tombol hamburger<br>• Menu yang sesuai halaman aktif ditandai warna `--color-primary` dan garis bawah | — | Tinggi |

## 4.3 Wireframe

> **Wireframe: Beranda (`/`)**
>
> **Layout**
> - Header global sticky (FR-BRD-005). Konten bertumpuk satu kolom per seksi, lebar maksimum `--content-max-width`
>
> **Komponen**
> - Hero: judul `--text-h1`, subjudul, dua tombol, dan ilustrasi tangkapan layar Layar CAT di sisi kanan desktop (di bawah teks pada mobile)
> - "Kenapa ASN Keren": grid kartu 4 kolom desktop, 2 tablet, 1 mobile. Setiap kartu berisi ikon, judul, dan satu kalimat
> - Harga: 2 kartu berdampingan. Kartu Premium diberi border `--color-accent` dan label "Paling Lengkap"
> - Info Rekrutmen Terbaru: grid kartu §2.2 berisi kategori, judul, dan tanggal terbit
> - Ajakan cek formasi: panel `--color-surface` dengan judul "Cari formasi yang sesuai jurusan Anda" dan tombol
> - FAQ: accordion
> - Footer
>
> **Behavior**
> - Tujuan tombol "Coba Tryout Gratis" bergantung status login (FR-BRD-001)
> - Halaman dirender di server agar dapat diindeks mesin pencari

> **Wireframe: Syarat & Ketentuan (`/syarat-ketentuan`)**
>
> **Layout**
> - Header global. Satu kolom teks dengan lebar maksimum 720px
>
> **Komponen**
> - Judul "Syarat & Ketentuan", baris "Berlaku sejak DD Bulan YYYY" (`--color-text-muted`), lalu isi dokumen dengan heading bernomor
>
> **Behavior**
> - Tautan dari form daftar membuka halaman ini di tab baru

> **Wireframe: Kebijakan Privasi (`/kebijakan-privasi`)**
>
> **Layout**
> - Sama dengan `/syarat-ketentuan`
>
> **Komponen**
> - Judul "Kebijakan Privasi", baris tanggal berlaku, lalu isi dokumen: data yang dikumpulkan, penggunaannya, penyimpanan, dan cara menghapus akun
>
> **Behavior**
> - Tautan dari form daftar membuka halaman ini di tab baru

> **Wireframe: Dasbor Peserta (`/dasbor`)**
>
> **Layout**
> - Header global. Desktop: 2 kolom, yaitu konten utama (kiri, flex) dan kolom samping 320px (kanan). Tablet ke bawah: satu kolom, dengan kolom samping dipindah ke bawah kartu sorotan
>
> **Komponen**
> - Banner verifikasi email atau banner masa aktif (bila berlaku)
> - Sapaan `--text-h2`
> - Kartu sorotan "Tryout belum selesai" (bila ada)
> - Kartu "Skor Terakhir": total besar, lalu tiga baris subtes TWK, TIU, TKP berisi skor, passing grade, dan bar progres
> - "Tryout untuk Anda": daftar kartu ringkas berisi nama, badge Gratis/Premium, dan tombol "Mulai" atau ikon gembok
> - Kolom samping: kartu status paket (FR-BRD-004) dan kartu "Progres Belajar" berisi persentase bab selesai per subtes, yang untuk GRT terkunci
>
> **Behavior**
> - Klik tryout terkunci → `/paket`
> - Data dasbor dimuat dengan skeleton §2.4

## 4.4 Ketergantungan

- Bergantung pada: AUT (status login), TRY dan HSL (sesi dan skor), PKT (status paket), INF (info terbaru), MDL (progres belajar)

---

# 5. MODUL: Tryout CAT

## 5.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-TRY-001** | Sebagai **Peserta Gratis**, saya ingin melihat daftar tryout gratis dan premium agar tahu apa yang bisa saya kerjakan. | FR-TRY-001 |
| **US-TRY-002** | Sebagai **Peserta Gratis**, saya ingin membaca petunjuk dan aturan sebelum mulai agar paham waktu dan penilaiannya seperti tes asli. | FR-TRY-002 |
| **US-TRY-003** | Sebagai **Peserta Gratis**, saya ingin mengerjakan soal di layar yang menyerupai CAT BKN agar terbiasa sebelum hari tes. | FR-TRY-003, FR-TRY-004, FR-TRY-005 |
| **US-TRY-004** | Sebagai **Peserta Premium**, saya ingin melanjutkan tryout setelah koneksi putus tanpa kehilangan jawaban agar latihan saya tidak sia-sia. | FR-TRY-006 |
| **US-TRY-005** | Sebagai **Peserta Premium**, saya ingin mengulang tryout yang sudah saya kerjakan agar bisa mengukur kemajuan. | FR-TRY-007 |
| **US-TRY-006** | Sebagai **Peserta Gratis**, saya ingin skor saya dihitung dengan aturan SKD yang berlaku agar hasilnya bisa dibandingkan dengan passing grade asli. | FR-TRY-008 |

## 5.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-TRY-001** | **Daftar Tryout** | Menampilkan semua Paket Tryout berstatus Tayang. | • Tab "Semua", "Gratis", "Premium". Urutan mengikuti urutan yang diatur Admin<br>• Setiap kartu memuat: nama tryout, badge "Gratis" atau "Premium" (`--color-accent`), "110 soal · 100 menit" sesuai Aturan CAT paketnya, dan status peserta: "Belum dikerjakan", "Sedang berjalan", atau "Skor terbaik: N"<br>• Tombol kartu: "Mulai" → `/tryout/{id}`, "Lanjutkan" jika ada sesi berjalan, atau "Kerjakan Lagi" jika pernah selesai<br>• Paket Premium bagi GRT tampil dengan ikon gembok dan tombol "Buka Paket Premium" → `/paket`, sesuai level **Premium** §1.4<br>• Paket berstatus Draf tidak tampil (level **Draf** §1.4)<br>• Jika belum ada paket Tayang → state kosong §2.4: "Tryout segera hadir" / "Kami sedang menyiapkan paket tryout. Cek kembali nanti." | BR-003 | Tinggi |
| **FR-TRY-002** | **Petunjuk & Mulai Sesi** | Menampilkan aturan tryout dan memulai Sesi Tryout. | • Memuat ringkasan Aturan CAT paket: jumlah soal per subtes, durasi total, aturan penilaian, dan passing grade per subtes dalam bentuk tabel<br>• Memuat tata tertib: "Waktu berjalan terus walaupun Anda menutup halaman.", "Anda bisa berpindah soal dan subtes dengan bebas.", "Jawaban tersimpan otomatis setiap kali dipilih."<br>• Checkbox "Saya sudah membaca petunjuk" wajib dicentang sebelum tombol "Mulai Tryout" aktif<br>• Klik "Mulai Tryout" → server membuat Sesi Tryout dengan waktu mulai dan waktu selesai (mulai + durasi), lalu redirect ke `/tryout/{id}/ujian`<br>• Jika peserta sudah punya sesi berjalan untuk paket ini → tombol berganti "Lanjutkan Tryout", tanpa membuat sesi baru<br>• Peserta hanya boleh punya satu sesi berjalan di semua paket. Jika ada sesi berjalan di paket lain → tombol disabled dengan teks "Selesaikan dulu tryout yang sedang berjalan." dan tautan ke sesi itu<br>• GRT yang membuka paket Premium → konten terkunci sesuai FR-AUT-012<br>• Email belum terverifikasi → RB-AUT-002 | BR-001 | Tinggi |
| **FR-TRY-003** | **Tampilan Soal & Menjawab** | Layar CAT menampilkan satu soal per layar dan menerima jawaban. | • Area soal menampilkan label "Soal nomor N" dan nama subtes ("TWK", "TIU", "TKP"), teks soal dengan `--text-question`, gambar soal bila ada, dan 5 opsi berlabel A–E<br>• Klik opsi atau tekan tombol keyboard A–E → opsi terpilih ditandai `--color-primary`, lalu jawaban disimpan (FR-TRY-006)<br>• Klik opsi lain mengganti jawaban. Tombol "Hapus Jawaban" mengosongkan jawaban soal itu<br>• Urutan soal: semua TWK, lalu TIU, lalu TKP, sesuai urutan di paket. Urutan opsi tidak diacak<br>• Tombol "Sebelumnya" disabled di soal pertama. Tombol "Berikutnya" di soal terakhir berganti menjadi "Akhiri Tes"<br>• Tombol panah kiri/kanan di keyboard berpindah ke soal sebelumnya/berikutnya | BR-001 | Tinggi |
| **FR-TRY-004** | **Navigasi Nomor & Ragu-ragu** | Panel nomor soal untuk berpindah langsung dan memantau status jawaban. | • Panel menampilkan semua nomor dalam grid, dikelompokkan per subtes dengan label TWK, TIU, TKP<br>• Warna nomor: soal aktif → `--color-primary`; terjawab → `--color-success`; ragu-ragu → `--color-warning` dengan penanda sudut segitiga di kanan atas; belum dijawab → hanya garis tepi `--color-text-muted`. Angka di atas warna status memakai `--color-on-signal`. Status tidak boleh dibedakan oleh warna saja, karena `--color-success` dan `--color-warning` punya kecerahan yang mirip (NFR-005)<br>• Klik nomor → pindah ke soal itu<br>• Tombol "Ragu-ragu" (atau tombol keyboard R) menyalakan/mematikan tanda ragu-ragu pada soal aktif. Soal ragu-ragu yang sudah punya jawaban tetap dihitung terjawab<br>• Ringkasan di atas panel: "Terjawab N · Ragu-ragu N · Belum N"<br>• Desktop: panel tampil tetap di kanan. Di bawah `--bp-desktop`: panel dibuka lewat tombol "Daftar Soal" sebagai drawer bawah | BR-001 | Tinggi |
| **FR-TRY-005** | **Timer & Akhiri Tes** | Hitung mundur waktu dan mengakhiri sesi. | • Timer di bar ujian menampilkan sisa waktu "HH:MM:SS" dengan `--font-mono`, dihitung dari waktu selesai di server<br>• Sisa waktu ≤ 5 menit → timer berwarna `--color-warning` dan toast satu kali "Sisa waktu 5 menit."<br>• Klik "Akhiri Tes" → dialog "Akhiri tes sekarang?" berisi ringkasan "Terjawab N · Ragu-ragu N · Belum dijawab N", peringatan "Jawaban tidak bisa diubah setelah tes diakhiri.", tombol "Kembali ke Soal" dan "Akhiri Tes"<br>• Jika dikonfirmasi → sesi ditutup, skor dihitung (FR-TRY-008), redirect ke `/hasil/{sesiId}`<br>• Saat waktu habis → sesi ditutup otomatis oleh server, dan halaman yang masih terbuka diarahkan ke `/hasil/{sesiId}` dengan alert "Waktu habis. Jawaban Anda telah dikirim."<br>• Sesi yang waktunya habis saat peserta tidak membuka halaman tetap ditutup oleh server dan dinilai dengan jawaban yang tersimpan | BR-001 | Tinggi |
| **FR-TRY-006** | **Autosave & Lanjutkan Sesi** | Jawaban tersimpan otomatis dan sesi bisa dilanjutkan. | • Setiap pemilihan jawaban, penghapusan jawaban, dan tanda ragu-ragu dikirim ke server. Indikator di bar ujian: "Menyimpan…", "Tersimpan", atau "Gagal menyimpan, mencoba lagi…" (`--color-danger`)<br>• Jika gagal → disimpan di `localStorage` dan dikirim ulang otomatis tiap 5 detik sampai berhasil. Peserta tetap bisa menjawab soal lain<br>• Membuka `/tryout/{id}/ujian` untuk sesi berjalan → semua jawaban dan tanda ragu-ragu dipulihkan dan peserta diarahkan ke soal terakhir yang dibuka. Sisa waktu mengikuti server (NFR-002)<br>• Menutup tab atau berpindah halaman memunculkan peringatan bawaan browser<br>• Membuka sesi yang sama di tab kedua → tab pertama menampilkan "Tryout ini dibuka di tab lain." dan berhenti mengirim jawaban | — | Tinggi |
| **FR-TRY-007** | **Ulangi Tryout** | Peserta mengerjakan ulang paket yang sudah pernah diselesaikan. | • Tombol "Kerjakan Lagi" di kartu tryout dan di halaman Hasil membuat Sesi Tryout baru dengan soal yang sama dan jawaban kosong<br>• Tidak ada batas jumlah pengulangan<br>• Setiap sesi diberi nomor percobaan ("Percobaan ke-2")<br>• Hanya percobaan pertama yang masuk ranking (RB-HSL-001) | — | Sedang |
| **FR-TRY-008** | **Penilaian** | Menghitung skor sesi saat sesi ditutup. | • TWK dan TIU: jawaban benar mendapat nilai benar, jawaban salah atau kosong mendapat nilai salah, sesuai Aturan CAT paket<br>• TKP: setiap opsi punya bobot 1–5 sesuai isian Admin, jawaban kosong bernilai 0<br>• Skor per subtes = jumlah nilai soal subtes itu. Skor total = jumlah ketiga skor subtes<br>• Status "Memenuhi Passing Grade" hanya jika setiap subtes ≥ passing grade-nya. Jika satu saja di bawah → "Belum Memenuhi Passing Grade"<br>• Skor, status, jumlah benar/salah/kosong per subtes, dan durasi pengerjaan disimpan permanen di sesi dan tidak dihitung ulang meskipun soal atau aturan diubah kemudian (RB-KON-003) | BR-001, BR-002 | Tinggi |

## 5.3 Wireframe

> **Wireframe: Daftar Tryout (`/tryout`)**
>
> **Layout**
> - Header global. Konten satu kolom, lebar maksimum `--content-max-width`
>
> **Komponen**
> - Judul "Tryout SKD"
> - Tab Semua / Gratis / Premium
> - Grid kartu §2.2: nama, badge, "110 soal · 100 menit", status peserta, dan tombol (FR-TRY-001)
>
> **Behavior**
> - Pergantian tab memfilter tanpa reload, dan tab aktif tersimpan di URL
> - Kartu terkunci mengarah ke `/paket`

> **Wireframe: Petunjuk Tryout (`/tryout/{id}`)**
>
> **Layout**
> - Header global. Satu kolom dengan lebar maksimum 720px
>
> **Komponen**
> - Breadcrumb "Tryout / Nama Tryout"
> - Judul nama tryout dengan badge
> - Tabel aturan: kolom Subtes, Jumlah Soal, Penilaian, Passing Grade, dan baris total durasi
> - Daftar tata tertib (FR-TRY-002)
> - Riwayat singkat peserta untuk paket ini: percobaan terakhir dan skor terbaik (bila ada)
> - Checkbox "Saya sudah membaca petunjuk"
> - Tombol primer "Mulai Tryout" atau "Lanjutkan Tryout"
>
> **Behavior**
> - Tombol disabled sampai checkbox dicentang, atau jika ada sesi berjalan di paket lain (FR-TRY-002)
> - Klik "Mulai Tryout" → tombol menampilkan spinner sampai sesi dibuat, lalu redirect

**Sketsa: Layar CAT**

```
┌──────────────────────────────────────────────────────────────┐
│ Tryout SKD #3      ⏱ 01:23:45     Tersimpan     [Akhiri Tes] │
├───────────────────────────────────────┬──────────────────────┤
│ Soal nomor 12 · TWK                   │ Terjawab 11 · Ragu 1 │
│                                       │ TWK                  │
│ Teks soal ...                         │ 1  2  3  4  5  6 ... │
│                                       │ TIU                  │
│ ( ) A. ...                            │ 31 32 33 ...         │
│ (•) B. ...                            │ TKP                  │
│ ( ) C. ...                            │ 66 67 ...            │
│ ( ) D. ...                            │                      │
│ ( ) E. ...                            │                      │
│                                       │                      │
│ [‹ Sebelumnya] [Ragu-ragu] [Berikutnya ›]                    │
└───────────────────────────────────────┴──────────────────────┘
```

> **Wireframe: Layar CAT (`/tryout/{id}/ujian`)**
>
> **Layout**
> - Header global diganti bar ujian sticky: nama tryout (kiri), timer (tengah), indikator simpan dan tombol "Akhiri Tes" berlatar `--color-danger` (kanan)
> - Desktop: area soal (kiri, flex) dan panel nomor 320px (kanan). Di bawah `--bp-desktop`: area soal penuh, panel nomor menjadi drawer bawah
> - Tidak ada menu navigasi lain, agar fokus seperti CAT asli
>
> **Komponen**
> - Area soal sesuai FR-TRY-003. Opsi berupa baris yang bisa diklik di seluruh lebarnya dengan `--radius-md`
> - Baris tombol bawah: "Sebelumnya", "Ragu-ragu" (toggle, `--color-warning` saat aktif), "Hapus Jawaban" (teks), "Berikutnya"
> - Panel nomor sesuai FR-TRY-004
> - Di mobile: tombol "Daftar Soal" di baris tombol bawah untuk membuka drawer panel nomor
>
> **Behavior**
> - Pindah soal tanpa permintaan ke server (NFR-001)
> - Pintasan keyboard: A–E memilih opsi, ← → berpindah soal, R ragu-ragu
> - Autosave, pemulihan sesi, dan tab ganda sesuai FR-TRY-006
> - Timer, peringatan 5 menit, dialog Akhiri Tes, dan waktu habis sesuai FR-TRY-005

## 5.4 Aturan Bisnis Modul

| Kode | Aturan | Konsekuensi |
|---|---|---|
| RB-TRY-001 | Satu peserta hanya boleh punya satu Sesi Tryout berjalan pada satu waktu | Tombol mulai paket lain disabled (FR-TRY-002) |
| RB-TRY-002 | Waktu selesai sesi ditentukan server saat sesi dibuat dan tidak dapat diperpanjang | Jam perangkat peserta tidak berpengaruh. Sesi ditutup tepat waktu oleh server |
| RB-TRY-003 | Sesi yang ditutup tidak dapat dibuka atau diubah lagi | Jawaban dan skor bersifat final. Mengerjakan ulang membuat sesi baru (FR-TRY-007) |

## 5.5 Ketergantungan

- Bergantung pada: KON (paket tryout, soal, Aturan CAT), AUT (login dan verifikasi email), PKT (status Premium)
- Menjadi prasyarat bagi: HSL

---

# 6. MODUL: Hasil, Pembahasan & Ranking

## 6.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-HSL-001** | Sebagai **Peserta Gratis**, saya ingin melihat skor per subtes dibanding passing grade segera setelah selesai agar tahu apakah saya sudah memenuhi syarat. | FR-HSL-001 |
| **US-HSL-002** | Sebagai **Peserta Premium**, saya ingin membaca pembahasan setiap soal agar memahami letak kesalahan saya. | FR-HSL-002 |
| **US-HSL-003** | Sebagai **Peserta Gratis**, saya ingin membaca beberapa contoh pembahasan agar bisa menilai mutunya sebelum membeli paket. | FR-HSL-003 |
| **US-HSL-004** | Sebagai **Peserta Gratis**, saya ingin melihat peringkat saya di antara peserta lain agar tahu posisi saya. | FR-HSL-004 |
| **US-HSL-005** | Sebagai **Peserta Gratis**, saya ingin melihat riwayat dan tren skor saya agar tahu apakah saya mengalami kemajuan. | FR-HSL-005 |
| **US-HSL-006** | Sebagai **Peserta Premium**, saya ingin mengetahui topik terlemah saya agar bisa fokus belajar di topik itu. | FR-HSL-006 |

## 6.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-HSL-001** | **Halaman Hasil** | Menampilkan skor sesi yang sudah ditutup. | • Hanya pemilik sesi yang bisa membuka `/hasil/{sesiId}`. Pengguna lain mendapat halaman 404<br>• Bagian atas: status "Memenuhi Passing Grade" (`--color-success`) atau "Belum Memenuhi Passing Grade" (`--color-danger`), skor total, nama tryout, nomor percobaan, tanggal, dan durasi pengerjaan<br>• Tiga kartu subtes berisi skor, passing grade, selisih ("+12 di atas passing grade" atau "−8 di bawah passing grade"), dan untuk TWK/TIU jumlah benar, salah, dan kosong<br>• Untuk percobaan pertama: "Peringkat N dari M peserta" dengan tautan → `/tryout/{id}/ranking`. Untuk percobaan berikutnya: "Percobaan ulang tidak masuk ranking."<br>• Tombol: "Lihat Pembahasan" → `/hasil/{sesiId}/pembahasan`, "Kerjakan Lagi" (FR-TRY-007), "Kembali ke Dasbor"<br>• Jika datang dari waktu habis → alert FR-TRY-005 di atas halaman | BR-001 | Tinggi |
| **FR-HSL-002** | **Pembahasan** | Menampilkan setiap soal beserta jawaban peserta, kunci, dan pembahasan. | • Setiap soal menampilkan teks soal, opsi A–E, jawaban peserta, dan pembahasan<br>• TWK/TIU: opsi kunci ditandai `--color-success` dengan ikon centang. Jawaban peserta yang salah ditandai `--color-danger` dengan ikon silang. Jawaban kosong diberi label "Tidak dijawab"<br>• TKP: setiap opsi menampilkan bobotnya ("Bobot 5"), dan jawaban peserta disorot<br>• Filter: "Semua", "Salah", "Ragu-ragu", "Tidak Dijawab", serta pilihan subtes<br>• Navigasi nomor seperti Layar CAT, dengan warna benar/salah/kosong<br>• Akses mengikuti level **Premium** §1.4, termasuk pengecualian Contoh Pembahasan (FR-HSL-003)<br>• Jika filter tidak menghasilkan soal → state kosong §2.4: "Tidak ada soal" / "Tidak ada soal yang cocok dengan filter ini." | BR-003 | Tinggi |
| **FR-HSL-003** | **Contoh Pembahasan untuk GRT** | GRT melihat pembahasan lengkap hanya pada soal yang ditandai Contoh Pembahasan. | • Pada soal yang ditandai Contoh Pembahasan: kunci dan pembahasan tampil penuh, dengan label "Contoh Pembahasan"<br>• Pada soal lain: GRT melihat soal, jawabannya, dan status benar/salah, tetapi kunci dan pembahasan diganti panel terkunci "Pembahasan lengkap tersedia di Paket Premium." dengan tombol "Buka Paket Premium" → `/paket`<br>• Filter "Contoh Pembahasan" tersedia khusus untuk GRT<br>• Setelah masa Premium berakhir, pembahasan sesi lama kembali mengikuti aturan GRT | BR-003 | Tinggi |
| **FR-HSL-004** | **Ranking Tryout** | Peringkat peserta pada satu paket tryout. | • Hanya percobaan pertama yang sudah ditutup yang masuk ranking (RB-HSL-001)<br>• Urutan: skor total tertinggi. Jika sama → TKP tertinggi, lalu TIU tertinggi, lalu TWK tertinggi, lalu waktu selesai paling awal<br>• Tabel 100 besar dengan kolom: Peringkat, Nama (disamarkan menjadi nama depan dan inisial, mis. "Rafi F."), Total, TWK, TIU, TKP, Status<br>• Baris milik peserta disorot `--color-surface` dengan border `--color-primary`. Jika peserta di luar 100 besar → barisnya ditampilkan terpisah di bawah tabel<br>• Teks "Diperbarui saat halaman dibuka · M peserta"<br>• Jika peserta belum mengerjakan paket ini → tabel tetap tampil dengan banner "Kerjakan tryout ini untuk masuk ranking." dan tombol "Mulai Tryout"<br>• Akses: level **Peserta** §1.4 untuk paket Gratis. Ranking paket Premium hanya untuk PRM | BR-008 | Tinggi |
| **FR-HSL-005** | **Riwayat** | Daftar semua sesi peserta dan tren skornya. | • Tabel kolom: Tryout, Tanggal, Percobaan, Total, TWK, TIU, TKP, Status. Urut tanggal terbaru, paginasi §2.4<br>• Klik baris → `/hasil/{sesiId}`<br>• Grafik garis "Tren Skor Total" untuk 10 sesi terakhir yang ditutup, dengan garis putus-putus untuk ambang total passing grade<br>• Jika belum ada sesi → state kosong §2.4: "Belum ada riwayat" / "Hasil tryout Anda akan muncul di sini." / tombol "Mulai Tryout" | — | Sedang |
| **FR-HSL-006** | **Analisis Kelemahan** | Menampilkan kinerja peserta per topik untuk PRM. | • Dihitung dari semua sesi peserta yang sudah ditutup<br>• TWK/TIU: persentase jawaban benar per topik. TKP: rata-rata bobot per topik dari skala 1–5<br>• Tampil di `/riwayat` sebagai kartu "Topik yang Perlu Diperkuat", berisi 3 topik terlemah dengan nilainya dan tautan "Pelajari" → bab modul belajar dengan topik yang sama (MDL)<br>• Tabel lengkap semua topik dapat dibuka lewat "Lihat Semua Topik"<br>• Topik dengan kurang dari 5 soal terjawab tidak dianalisis dan diberi label "Data belum cukup"<br>• GRT melihat kartu ini terkunci sesuai level **Premium** §1.4 | BR-003 | Sedang |

## 6.3 Wireframe

> **Wireframe: Hasil Tryout (`/hasil/{sesiId}`)**
>
> **Layout**
> - Header global. Satu kolom dengan lebar maksimum 880px
>
> **Komponen**
> - Panel status di atas: ikon, status kelulusan, skor total `--text-h1`, dan baris meta (tryout, percobaan, tanggal, durasi)
> - Grid 3 kartu subtes (1 kolom di mobile), masing-masing berisi skor, passing grade, bar progres terhadap passing grade, selisih, dan rincian benar/salah/kosong
> - Baris peringkat (FR-HSL-001)
> - Baris tombol: primer "Lihat Pembahasan", sekunder "Kerjakan Lagi", teks "Kembali ke Dasbor"
>
> **Behavior**
> - Bar progres berwarna `--color-success` jika memenuhi passing grade, dan `--color-danger` jika belum

> **Wireframe: Pembahasan (`/hasil/{sesiId}/pembahasan`)**
>
> **Layout**
> - Header global. Desktop: konten soal (kiri, flex) dan panel nomor 320px (kanan). Mobile: panel nomor sebagai drawer
>
> **Komponen**
> - Baris filter: segmented control status jawaban dan dropdown subtes
> - Kartu soal: label nomor dan subtes, teks soal, opsi dengan penanda (FR-HSL-002), dan blok "Pembahasan" berlatar `--color-surface`
> - Untuk GRT: blok pembahasan terkunci (FR-HSL-003)
> - Tombol "Sebelumnya" dan "Berikutnya"
>
> **Behavior**
> - Filter mengubah daftar nomor yang bisa dinavigasi tanpa reload
> - Klik nomor di panel → pindah ke soal itu

> **Wireframe: Ranking Tryout (`/tryout/{id}/ranking`)**
>
> **Layout**
> - Header global. Satu kolom, lebar maksimum `--content-max-width`
>
> **Komponen**
> - Breadcrumb "Tryout / Nama Tryout / Ranking"
> - Kartu posisi peserta: "Peringkat Anda: N dari M" dan skor total
> - Tabel 100 besar (FR-HSL-004). Di mobile, kolom TWK/TIU/TKP disembunyikan dan bisa dilihat dengan mengetuk baris
>
> **Behavior**
> - Baris peserta disorot. Jika di luar 100 besar, ditampilkan di bawah tabel
> - Banner untuk peserta yang belum mengerjakan (FR-HSL-004)

> **Wireframe: Riwayat & Analisis (`/riwayat`)**
>
> **Layout**
> - Header global. Satu kolom, lebar maksimum `--content-max-width`
>
> **Komponen**
> - Judul "Riwayat & Analisis"
> - Kartu "Topik yang Perlu Diperkuat" (FR-HSL-006), terkunci untuk GRT
> - Grafik "Tren Skor Total"
> - Tabel riwayat (FR-HSL-005)
>
> **Behavior**
> - Klik "Pelajari" pada topik → bab modul terkait. Bagi GRT, kartu terkunci mengarah ke `/paket`
> - Klik baris tabel → halaman Hasil

## 6.4 Aturan Bisnis Modul

| Kode | Aturan | Konsekuensi |
|---|---|---|
| RB-HSL-001 | Hanya percobaan pertama setiap peserta pada satu paket yang masuk ranking | Mencegah peringkat naik karena hafal soal |
| RB-HSL-002 | Nama peserta di ranking selalu disamarkan menjadi nama depan dan inisial | Email dan nama lengkap tidak pernah tampil ke peserta lain |

## 6.5 Ketergantungan

- Bergantung pada: TRY (sesi dan skor), KON (pembahasan, topik, tanda Contoh Pembahasan), PKT (status Premium)
- Menjadi prasyarat bagi: BRD (Skor Terakhir), MDL (tautan dari analisis)

---

# 7. MODUL: Modul Belajar

## 7.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-MDL-001** | Sebagai **Peserta Premium**, saya ingin membaca materi per subtes dan topik agar bisa memperkuat bagian yang lemah. | FR-MDL-001, FR-MDL-002 |
| **US-MDL-002** | Sebagai **Peserta Premium**, saya ingin menandai bab yang sudah saya pelajari agar tahu progres belajar saya. | FR-MDL-003 |
| **US-MDL-003** | Sebagai **Peserta Gratis**, saya ingin melihat daftar isi modul agar tahu cakupan materi di Paket Premium. | FR-MDL-001 |

## 7.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-MDL-001** | **Daftar Modul Belajar** | Daftar bab materi per subtes. | • Tab "TWK", "TIU", "TKP"<br>• Setiap bab menampilkan nomor, judul, ringkasan satu kalimat, estimasi waktu baca ("±12 menit"), dan untuk PRM tanda "Selesai" bila sudah ditandai<br>• Progres per subtes di atas daftar: "4 dari 10 bab selesai" dan bar progres (hanya PRM)<br>• Bagi GRT: daftar bab tetap terlihat, tetapi setiap bab memakai ikon gembok dan banner di atas daftar "Materi lengkap tersedia di Paket Premium." dengan tombol "Buka Paket Premium", sesuai level **Premium** §1.4<br>• Bab berstatus Draf tidak tampil<br>• Jika subtes belum punya bab Tayang → state kosong §2.4: "Materi segera hadir" / "Materi subtes ini sedang disiapkan." | BR-003 | Tinggi |
| **FR-MDL-002** | **Materi Bab** | Menampilkan isi satu bab. | • Isi bab berupa rich text: heading, paragraf, daftar, tabel, gambar, dan kotak "Contoh Soal" berlatar `--color-surface`<br>• Desktop: daftar isi bab subtes yang sama di sidebar kiri. Mobile: dropdown di atas konten<br>• Tombol "Bab Sebelumnya" dan "Bab Berikutnya" di bawah konten, disabled di bab pertama/terakhir<br>• Akses level **Premium** §1.4. GRT yang membuka URL langsung melihat judul, ringkasan, dan panel terkunci | BR-003 | Tinggi |
| **FR-MDL-003** | **Tandai Selesai** | PRM menandai bab yang sudah dipelajari. | • Tombol "Tandai Selesai" di akhir materi. Setelah diklik, tombol berganti "Selesai ✓" dan bisa diklik lagi untuk membatalkan<br>• Progres tersimpan di akun dan muncul di `/belajar` serta kartu "Progres Belajar" di dasbor<br>• Progres tetap tersimpan setelah masa Premium berakhir, dan tampil lagi bila paket diaktifkan kembali | — | Sedang |

## 7.3 Wireframe

> **Wireframe: Daftar Modul Belajar (`/belajar`)**
>
> **Layout**
> - Header global. Satu kolom dengan lebar maksimum 880px
>
> **Komponen**
> - Judul "Modul Belajar"
> - Tab TWK / TIU / TKP
> - Baris progres subtes (PRM) atau banner terkunci (GRT)
> - Daftar bab berupa baris kartu: nomor dalam lingkaran, judul, ringkasan, estimasi waktu, dan status atau ikon gembok
>
> **Behavior**
> - Tab aktif tersimpan di URL
> - Klik bab → `/belajar/{slug}`. Bagi GRT, klik bab membuka halaman bab terkunci

> **Wireframe: Materi Modul (`/belajar/{slug}`)**
>
> **Layout**
> - Header global. Desktop: sidebar daftar isi 260px (kiri) dan konten artikel dengan lebar maksimum 720px (kanan). Mobile: satu kolom
>
> **Komponen**
> - Breadcrumb "Belajar / TWK / Judul Bab"
> - Judul bab `--text-h1` dan estimasi waktu baca
> - Isi materi (FR-MDL-002)
> - Tombol "Tandai Selesai"
> - Navigasi "Bab Sebelumnya" dan "Bab Berikutnya"
>
> **Behavior**
> - Sidebar menyorot bab aktif dan menandai bab yang selesai
> - Status selesai diperbarui tanpa reload

## 7.4 Ketergantungan

- Bergantung pada: KON (bab dan topik), PKT (status Premium)
- Menjadi prasyarat bagi: HSL (tautan "Pelajari" dari analisis kelemahan)

# 8. MODUL: Paket & Aktivasi

## 8.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-PKT-001** | Sebagai **Pengunjung**, saya ingin melihat isi dan harga Paket Premium agar tahu apa yang saya dapat sebelum membeli. | FR-PKT-001 |
| **US-PKT-002** | Sebagai **Peserta Gratis**, saya ingin membeli Paket Premium di Lynk.id lalu mengaktifkannya dengan nomor transaksi agar bisa langsung memakai konten premium. | FR-PKT-002, FR-PKT-003, FR-PKT-004 |
| **US-PKT-003** | Sebagai **Peserta Premium**, saya ingin memperpanjang masa aktif dengan membeli lagi agar akses tidak terputus. | FR-PKT-004 |
| **US-PKT-004** | Sebagai **Peserta Premium**, saya ingin diingatkan lewat email sebelum masa aktif berakhir agar tidak kehilangan akses tanpa sadar. | FR-PKT-005 |
| **US-PKT-005** | Sebagai **Admin**, saya ingin melihat transaksi yang masuk dari Lynk.id beserta status klaimnya agar bisa memeriksa pembayaran. | FR-PKT-006 |
| **US-PKT-006** | Sebagai **Admin**, saya ingin mengklaimkan transaksi untuk peserta yang kesulitan agar pembeli yang sah tetap mendapat aksesnya. | FR-PKT-007 |
| **US-PKT-007** | Sebagai **Admin**, saya ingin mengatur harga dan tautan produk Lynk.id agar halaman paket selalu sesuai dengan produk yang dijual. | FR-PKT-008 |

## 8.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-PKT-001** | **Halaman Paket** | Menjelaskan perbandingan Gratis dan Premium serta cara membeli. | • Dua kolom perbandingan "Gratis" dan "Premium". Baris fitur: tryout ("2 tryout" vs "2 gratis + 10 premium"), skor & ranking (keduanya ✓), pembahasan ("Contoh" vs "Lengkap"), modul belajar (— vs ✓), analisis kelemahan (— vs ✓)<br>• Harga "Rp50.000" dengan keterangan "sekali bayar, aktif 12 bulan sejak aktivasi". Nilainya diambil dari Pengaturan Paket (FR-PKT-008)<br>• Seksi "Cara Membeli" 3 langkah: "1. Bayar di Lynk.id", "2. Salin nomor transaksi dari email bukti pembayaran Lynk.id", "3. Masukkan nomor transaksi di halaman Klaim"<br>• Tombol: Pengunjung → "Daftar untuk Membeli" → `/daftar?next=/paket`; GRT → "Beli di Lynk.id" (FR-PKT-002) dan tautan "Sudah bayar? Klaim di sini" → `/paket/klaim`; PRM → teks "Premium aktif s.d. DD Bulan YYYY" dan tombol "Perpanjang di Lynk.id" | BR-003 | Tinggi |
| **FR-PKT-002** | **Tautan Pembelian Lynk.id** | Mengarahkan peserta ke halaman produk di Lynk.id. | • Tombol membuka URL produk Lynk.id dari Pengaturan Paket di tab baru<br>• Sebelum membuka tab, tampil dialog "Simpan nomor transaksi Anda" berisi teks "Setelah membayar, Anda akan menerima email dari Lynk.id. Salin nomor transaksinya, lalu klaim di halaman ini." dan tombol "Lanjut ke Lynk.id"<br>• Konten yang diterima pembeli di Lynk.id berisi tautan ke `/paket/klaim` dan instruksi klaim (diatur Admin di dashboard Lynk.id) | BR-004 | Tinggi |
| **FR-PKT-003** | **Penerimaan Webhook Lynk.id** | Endpoint `POST /api/webhooks/lynk` mencatat transaksi berhasil dari Lynk.id. | • Signature `X-Lynk-Signature` diverifikasi sesuai NFR-003 dengan pembandingan constant-time. Jika tidak cocok → respons 401, transaksi tidak dicatat, dan kejadian masuk log<br>• Transaksi yang valid dicatat dengan field: Nomor Transaksi (`refId`), nominal (`grandTotal`), `message_id`, payload mentah, waktu diterima, dan status "Belum Diklaim"<br>• Idempoten: webhook dengan `message_id` yang sudah tercatat dibalas 200 tanpa membuat catatan baru<br>• Respons 200 dikirim dalam ≤ 3 detik. Proses lanjutan tidak menahan respons<br>• Field payload selain yang terdokumentasi disimpan apa adanya di payload mentah | BR-004 | Tinggi |
| **FR-PKT-004** | **Klaim Nomor Transaksi** | Peserta mengaktifkan atau memperpanjang Paket Premium dengan nomor transaksi. | • Field "Nomor Transaksi" (teks, wajib, spasi di awal/akhir dipangkas) dan tombol "Klaim Paket"<br>• Jika nomor ditemukan, berstatus Belum Diklaim, dan nominalnya ≥ harga di Pengaturan Paket → status menjadi Diklaim oleh akun ini, lalu: GRT → Premium aktif 12 bulan sejak saat klaim; PRM → tanggal berakhir diperpanjang 12 bulan dari tanggal berakhir saat ini. Lalu toast "Paket Premium aktif s.d. DD Bulan YYYY." dan redirect ke `/dasbor`<br>• Jika nomor belum diterima → "Nomor transaksi belum kami terima. Jika Anda baru saja membayar, tunggu 5 menit lalu coba lagi."<br>• Jika sudah diklaim → "Nomor transaksi ini sudah diklaim. Jika ini pembelian Anda, hubungi kami di email bantuan."<br>• Jika nominal < harga → "Nominal transaksi tidak sesuai harga paket. Hubungi kami di email bantuan."<br>• Setiap klaim gagal dihitung untuk batas 5 percobaan per jam (NFR-003). Setelah batas → tombol disabled dengan "Terlalu banyak percobaan. Coba lagi dalam 1 jam."<br>• Email belum terverifikasi → RB-AUT-002<br>• Lokasi nomor transaksi di email bukti Lynk.id harus dipastikan lewat transaksi uji, lalu dijelaskan dengan gambar contoh di halaman ini [PERLU KONFIRMASI: format refId dan letaknya di email bukti pembayaran Lynk.id] | BR-004, BR-003 | Tinggi |
| **FR-PKT-005** | **Pengingat & Berakhirnya Masa Aktif** | Mengingatkan dan mengakhiri masa aktif Premium. | • Email pengingat dikirim 7 hari dan 1 hari sebelum masa aktif berakhir, berjudul "Paket Premium ASN Keren berakhir dalam N hari", dengan tombol "Perpanjang Sekarang" → `/paket`<br>• Pada tanggal berakhir pukul 23.59 WITA → akun kembali berstatus GRT. Konten Premium terkunci lagi, dan riwayat serta progres tetap tersimpan<br>• Pengecekan berjalan sebagai tugas terjadwal harian pukul 00.05 WITA. Akses juga dicek ulang setiap kali halaman Premium dibuka | BR-003 | Sedang |
| **FR-PKT-006** | **Daftar Transaksi Admin** | Admin memantau transaksi Lynk.id dan klaimnya. | • Tab "Transaksi" di `/admin/transaksi`: tabel kolom Nomor Transaksi (`--font-mono`), Nominal, Diterima, Status ("Belum Diklaim"/"Diklaim"), Diklaim Oleh (email), Waktu Klaim<br>• Pencarian nomor transaksi atau email. Filter Status. Urut Diterima terbaru. Paginasi §2.4<br>• Ringkasan di atas tabel: jumlah transaksi bulan ini, jumlah belum diklaim lebih dari 24 jam, dan total nominal bulan ini<br>• Klik baris → panel detail berisi payload mentah dalam format JSON yang bisa disalin | BR-004 | Tinggi |
| **FR-PKT-007** | **Klaim Manual oleh Admin** | Admin menghubungkan transaksi Belum Diklaim ke akun peserta. | • Di panel detail transaksi Belum Diklaim: field "Email peserta" dan tombol "Klaimkan ke Peserta"<br>• Jika email tidak terdaftar → "Akun dengan email ini tidak ditemukan."<br>• Konfirmasi dialog "Klaimkan transaksi ini ke email@contoh.com?" → berlaku sama dengan FR-PKT-004 (aktivasi atau perpanjangan), lalu toast "Transaksi berhasil diklaimkan."<br>• Admin juga bisa membatalkan klaim transaksi yang salah lewat tombol "Batalkan Klaim" dengan dialog destruktif §2.4. Masa aktif peserta dikurangi 12 bulan, dan transaksi kembali ke status Belum Diklaim<br>• Semua aksi tercatat di audit log (NFR-003) | BR-004 | Sedang |
| **FR-PKT-008** | **Pengaturan Paket** | Admin mengatur harga yang ditampilkan dan tautan produk Lynk.id. | • Tab "Pengaturan" di `/admin/transaksi`: field Harga (angka rupiah, wajib, > 0) dan URL Produk Lynk.id (URL, wajib, harus diawali `https://lynk.id/`)<br>• Tombol "Simpan" → toast "Pengaturan paket disimpan." Perubahan langsung tampil di `/paket`<br>• Masa aktif tetap 12 bulan dan tidak dapat diubah dari halaman ini | BR-003 | Sedang |

## 8.3 Wireframe

> **Wireframe: Paket Premium (`/paket`)**
>
> **Layout**
> - Header global. Satu kolom dengan lebar maksimum 880px
>
> **Komponen**
> - Judul "Paket Premium" dan subjudul "Sekali bayar, belajar 12 bulan."
> - Tabel perbandingan Gratis dan Premium (FR-PKT-001), dengan kolom Premium diberi border `--color-accent`
> - Harga besar `--text-h1`, keterangan masa aktif, dan tombol sesuai status pengguna
> - "Cara Membeli": 3 langkah bernomor dalam baris horizontal (bertumpuk di mobile)
> - FAQ singkat pembayaran dalam accordion: "Berapa lama nomor transaksi bisa diklaim?", "Saya kehilangan nomor transaksi", "Apakah bisa dipakai di 2 perangkat?"
>
> **Behavior**
> - Klik "Beli di Lynk.id" → dialog FR-PKT-002, lalu tab baru ke Lynk.id

> **Wireframe: Klaim Pembelian (`/paket/klaim`)**
>
> **Layout**
> - Header global. Kartu tengah dengan lebar maksimum 480px
>
> **Komponen**
> - Judul "Klaim Paket Premium"
> - Teks "Masukkan nomor transaksi dari email bukti pembayaran Lynk.id."
> - Gambar contoh email bukti dengan lokasi nomor transaksi disorot
> - Field Nomor Transaksi dengan `--font-mono`
> - Tombol primer "Klaim Paket"
> - Tautan "Belum membeli? Beli di Lynk.id" dan "Butuh bantuan? Hubungi email bantuan"
>
> **Behavior**
> - Tombol disabled sampai field terisi, dan saat klaim diproses (spinner)
> - Pesan gagal tampil di bawah field. Pesan berhasil dan redirect sesuai FR-PKT-004
> - Pengunjung yang membuka halaman ini → `/masuk?next=/paket/klaim` (FR-AUT-012)

> **Wireframe: Transaksi & Klaim (`/admin/transaksi`)**
>
> **Layout**
> - Kerangka backoffice (lihat sketsa di modul KON). Tab "Transaksi" dan "Pengaturan"
>
> **Komponen**
> - Tab Transaksi: 3 kartu ringkasan, baris pencarian dan filter, tabel (FR-PKT-006), paginasi
> - Panel detail kanan 400px: data transaksi, payload JSON dalam blok kode dengan tombol "Salin", dan bagian klaim manual atau pembatalan klaim (FR-PKT-007)
> - Tab Pengaturan: form Harga dan URL Produk Lynk.id (FR-PKT-008)
>
> **Behavior**
> - Transaksi Belum Diklaim lebih dari 24 jam diberi badge `--color-warning`
> - Aksi klaim manual memperbarui tabel tanpa reload

## 8.4 Aturan Bisnis Modul

| Kode | Aturan | Konsekuensi |
|---|---|---|
| RB-PKT-001 | Satu nomor transaksi hanya bisa diklaim satu kali, oleh satu akun | Klaim kedua ditolak (FR-PKT-004) |
| RB-PKT-002 | Setiap klaim yang berhasil menambah tepat 12 bulan masa aktif | Pembelian ganda memperpanjang, bukan menumpuk paket |
| RB-PKT-003 | Status Premium hanya berubah lewat klaim (peserta atau Admin) dan berakhirnya masa aktif | Tidak ada jalur aktivasi lain, termasuk dari webhook secara langsung |

## 8.5 Ketergantungan

- Bergantung pada: Lynk.id (produk dan webhook), AUT (akun terverifikasi), layanan SMTP (email pengingat)
- Menjadi prasyarat bagi: TRY, HSL, MDL (penentuan akses Premium), BRD (status paket)

---

# 9. MODUL: Manajemen Konten

## 9.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-KON-001** | Sebagai **Admin**, saya ingin melihat ringkasan kondisi aplikasi agar tahu apa yang perlu ditangani hari ini. | FR-KON-001 |
| **US-KON-002** | Sebagai **Admin**, saya ingin mengimpor soal hasil draf AI dari file Excel agar tidak perlu memasukkan ratusan soal satu per satu. | FR-KON-002 |
| **US-KON-003** | Sebagai **Admin**, saya ingin mencari dan memfilter bank soal agar mudah menemukan soal yang perlu ditinjau. | FR-KON-003 |
| **US-KON-004** | Sebagai **Admin**, saya ingin meninjau, mengedit, dan menayangkan setiap soal agar hanya soal yang sudah benar yang dilihat peserta. | FR-KON-004 |
| **US-KON-005** | Sebagai **Admin**, saya ingin menyusun paket tryout dari bank soal agar komposisinya sesuai Aturan CAT. | FR-KON-005 |
| **US-KON-006** | Sebagai **Admin**, saya ingin memperbarui Aturan CAT saat ada ketentuan baru agar simulasi tetap sesuai tes asli. | FR-KON-006 |
| **US-KON-007** | Sebagai **Admin**, saya ingin menulis dan menayangkan bab modul belajar agar peserta premium punya materi. | FR-KON-007 |
| **US-KON-008** | Sebagai **Admin**, saya ingin mengelola daftar topik per subtes agar soal, analisis kelemahan, dan modul belajar saling terhubung. | FR-KON-008 |
| **US-KON-009** | Sebagai **Admin**, saya ingin menjadwalkan dan mengumumkan pemeliharaan agar tidak ada sesi tryout yang terpotong. | FR-KON-009 |

## 9.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-KON-001** | **Dasbor Admin** | Ringkasan angka utama dan pekerjaan yang tertunda. | • Kartu angka: Total Pengguna, Premium Aktif, Konversi (Premium Aktif ÷ Total Pengguna terverifikasi, dalam persen, satu desimal), Sesi Tryout 7 hari terakhir<br>• Daftar "Perlu Tindakan": jumlah soal Draf, jumlah bab modul Draf, dan transaksi Belum Diklaim lebih dari 24 jam. Setiap baris menautkan ke halaman terkait dengan filter terpasang<br>• Grafik batang pendaftaran harian selama 30 hari terakhir | BR-003 | Sedang |
| **FR-KON-002** | **Impor Soal dari Excel** | Admin mengunggah file Excel soal hasil draf AI. | • Tombol "Unduh Template" memberikan file `.xlsx` berkolom: Subtes (TWK/TIU/TKP), Topik, Soal, Opsi A, Opsi B, Opsi C, Opsi D, Opsi E, Kunci (A–E, hanya TWK/TIU), Bobot A–Bobot E (1–5, hanya TKP), Pembahasan<br>• Unggah file `.xlsx` maksimal 5 MB dan 500 baris. Di luar itu → "File harus .xlsx, maksimal 5 MB dan 500 baris."<br>• Setiap baris divalidasi: kolom wajib terisi; Subtes valid; Topik ada di daftar topik subtes itu (FR-KON-008); TWK/TIU punya Kunci A–E; TKP punya 5 bobot berbeda dari 1 sampai 5<br>• Pratinjau hasil validasi: tabel baris dengan status "Valid" atau "Error" beserta alasannya (mis. "Baris 14: Kunci harus A–E"), dan ringkasan "480 valid · 20 error"<br>• Tombol "Impor N Soal Valid" mengimpor hanya baris valid sebagai soal berstatus **Draf**. Baris error bisa diunduh sebagai file `.xlsx` untuk diperbaiki<br>• Gambar soal tidak diimpor lewat Excel. Gambar ditambahkan lewat Editor Soal | BR-006 | Tinggi |
| **FR-KON-003** | **Bank Soal** | Daftar semua soal dengan pencarian dan filter. | • Tabel kolom: ID, Cuplikan Soal (80 karakter pertama), Subtes, Topik, Status ("Draf"/"Tayang"), Dipakai di (jumlah paket), Diperbarui<br>• Pencarian teks soal. Filter Subtes, Topik, Status, dan "Belum dipakai di paket". Paginasi §2.4<br>• Tombol "Tambah Soal" → `/admin/soal/{id}` mode baru, dan tombol "Impor Excel" → `/admin/soal/impor`<br>• Pilih banyak baris → aksi massal "Tayangkan" dan "Jadikan Draf"<br>• Tab "Topik" di halaman ini untuk FR-KON-008 | BR-006 | Tinggi |
| **FR-KON-004** | **Editor Soal & Status** | Admin membuat, meninjau, dan mengubah status satu soal. | • Field: Subtes (wajib), Topik (wajib, sesuai subtes), Teks Soal (rich text dengan gambar, wajib), Opsi A–E (teks wajib, gambar opsional), Kunci (TWK/TIU, wajib) atau Bobot 1–5 per opsi (TKP, wajib, tiap bobot dipakai satu kali), Pembahasan (rich text, wajib)<br>• Gambar: JPG/PNG/WebP maksimal 1 MB per gambar<br>• Tombol "Simpan Draf" dan "Simpan & Tayangkan". Toast "Soal disimpan." atau "Soal ditayangkan."<br>• Pratinjau tampilan soal seperti di Layar CAT dan di Pembahasan, dalam mode terang dan gelap<br>• Soal Tayang yang dipakai paket Tayang tidak bisa dijadikan Draf. Tombolnya disabled dengan keterangan "Soal dipakai di paket yang sedang tayang."<br>• Hapus soal hanya untuk soal yang belum pernah dipakai di sesi peserta, lewat dialog destruktif §2.4. Selain itu, tombol "Hapus" tidak tampil | BR-006 | Tinggi |
| **FR-KON-005** | **Kelola Paket Tryout** | Admin menyusun paket dari bank soal. | • Daftar paket: Nama, Jenis ("Gratis"/"Premium"), Versi Aturan CAT, Jumlah Soal, Status, Urutan, Jumlah Sesi. Urutan diubah dengan drag & drop dan menentukan urutan tampil di `/tryout`<br>• Form paket: Nama (wajib, maks. 80 karakter), Jenis, Versi Aturan CAT (default: versi aktif), dan pemilih soal per subtes dari soal **Tayang**, dengan penghitung "TWK 28/30"<br>• Soal dalam paket bisa diurutkan ulang dengan drag & drop di dalam subtesnya<br>• Paket Gratis: setiap soal punya toggle "Contoh Pembahasan" (FR-HSL-003)<br>• "Tayangkan Paket" aktif hanya jika jumlah soal per subtes tepat sama dengan Versi Aturan CAT paket dan semua soalnya Tayang. Jika tidak → tombol disabled dengan daftar kekurangannya<br>• Paket Tayang tidak bisa diubah komposisi soalnya. Untuk mengubah, Admin memakai "Duplikat Paket", yang membuat salinan berstatus Draf<br>• Paket Tayang bisa ditarik ke Draf lewat dialog konfirmasi. Sesi berjalan tetap bisa diselesaikan, tetapi paket hilang dari `/tryout` | BR-001, BR-003, BR-006 | Tinggi |
| **FR-KON-006** | **Aturan CAT** | Admin mengelola versi Aturan CAT. | • Satu versi berisi: Nama Versi (mis. "SKD 2026"), dasar ketentuan (teks, mis. "KepmenPANRB 674/2026"), jumlah soal per subtes, durasi total (menit), nilai benar dan nilai salah untuk TWK/TIU, dan passing grade per subtes<br>• Nilai awal saat aplikasi dipasang: TWK 30 soal, TIU 35 soal, TKP 45 soal, durasi 100 menit, TWK/TIU benar 5 dan salah 0, TKP bobot 1–5, passing grade TWK 65, TIU 80, TKP 166, sesuai Keputusan Menteri PANRB Nomor 674 Tahun 2026 (20 November 2026) untuk kebutuhan umum<br>• Tombol "Buat Versi Baru" menyalin versi aktif sebagai titik awal. Versi yang sudah dipakai paket tidak bisa diedit, hanya dijadikan dasar versi baru<br>• Satu versi ditandai "Aktif" sebagai default untuk paket baru. Mengganti versi aktif tidak mengubah paket yang sudah ada | BR-002 | Tinggi |
| **FR-KON-007** | **Kelola Modul Belajar** | Admin menulis dan menayangkan bab materi. | • Daftar bab per tab subtes: Judul, Topik, Status, Urutan (drag & drop), Diperbarui<br>• Form bab: Subtes (wajib), Topik (wajib), Judul (wajib, maks. 100 karakter), Slug (otomatis dari judul, bisa diubah, unik), Ringkasan (wajib, maks. 160 karakter), Isi (rich text: heading, daftar, tabel, gambar, kotak "Contoh Soal"), Estimasi waktu baca (otomatis dari jumlah kata, 200 kata per menit)<br>• Tombol "Simpan Draf", "Simpan & Tayangkan", dan "Pratinjau" (membuka tampilan peserta di tab baru)<br>• Bab Tayang bisa ditarik ke Draf, dan hilang dari `/belajar` | BR-006 | Tinggi |
| **FR-KON-008** | **Kelola Topik** | Daftar topik per subtes yang dipakai soal dan bab modul. | • Tab "Topik" di `/admin/soal`: daftar per subtes berisi Nama Topik, Jumlah Soal, dan Jumlah Bab<br>• Tambah dan ubah nama topik lewat form inline. Nama unik di dalam subtesnya<br>• Topik yang masih dipakai soal atau bab tidak bisa dihapus. Tombolnya disabled dengan keterangan "Masih dipakai N soal."<br>• Topik awal: TWK (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika, Nasionalisme, Integritas, Bela Negara, Bahasa Indonesia), TIU (Verbal, Numerik, Figural), TKP (Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Teknologi Informasi dan Komunikasi, Profesionalisme, Antiradikalisme) | — | Sedang |
| **FR-KON-009** | **Jadwal Pemeliharaan** | Admin menjadwalkan pemeliharaan; peserta diberi tahu dan sesi tryout tidak terpotong. | • Kartu "Pemeliharaan" di `/admin`: field Mulai (tanggal dan jam WITA), Durasi (15–120 menit), Keterangan (maks. 160 karakter), tombol "Jadwalkan"<br>• Jika jadwal jatuh di masa beku NFR-004 → peringatan "Jadwal ini berada di masa beku SKD. Lanjutkan hanya untuk perbaikan darurat." dan tombol "Tetap Jadwalkan"<br>• Sejak 48 jam sebelum mulai, semua halaman publik dan peserta menampilkan banner `--color-info`: "Pemeliharaan terjadwal DD Bulan, HH.MM–HH.MM WITA. ASN Keren tidak dapat diakses selama itu."<br>• Jika mulai sesi + durasi tryout melewati waktu mulai pemeliharaan → tombol "Mulai Tryout" disabled dengan teks "Tryout baru dapat dimulai setelah pemeliharaan selesai pukul HH.MM WITA." Sesi yang sudah berjalan tidak terpengaruh<br>• Admin dapat membatalkan jadwal, lalu banner langsung hilang | — | Sedang |

## 9.3 Wireframe

**Sketsa: Kerangka Backoffice**

```
┌───────────────┬──────────────────────────────────────────────┐
│ ASN Keren     │ Judul Halaman                 [Aksi Utama]   │
│ ADMIN         ├──────────────────────────────────────────────┤
│               │ [Cari...]  [Filter ▾]  [Filter ▾]            │
│ Dasbor        │ ┌──────────────────────────────────────────┐ │
│ Bank Soal     │ │ Tabel                                    │ │
│ Paket Tryout  │ │                                          │ │
│ Aturan CAT    │ └──────────────────────────────────────────┘ │
│ Modul Belajar │ ‹ 1 2 3 ›                                    │
│ Info Rekrut.  │                                              │
│ Formasi       │                                              │
│ Transaksi     │                                              │
│ Pengguna      │                                              │
└───────────────┴──────────────────────────────────────────────┘
```

> **Wireframe: Dasbor Admin (`/admin`)**
>
> **Layout**
> - Kerangka backoffice: sidebar 240px (kiri) berisi logo, label "ADMIN", menu Dasbor, Bank Soal, Paket Tryout, Aturan CAT, Modul Belajar, Info Rekrutmen, Formasi, Transaksi, Pengguna, dan di bawahnya toggle mode serta "Keluar". Konten di kanan
> - Di bawah `--bp-desktop`: sidebar menjadi drawer yang dibuka tombol hamburger
>
> **Komponen**
> - Grid 4 kartu angka (FR-KON-001)
> - Panel "Perlu Tindakan" berupa daftar tautan dengan badge jumlah
> - Kartu "Pemeliharaan" berisi jadwal aktif (bila ada) dan form penjadwalan (FR-KON-009)
> - Grafik batang pendaftaran 30 hari
>
> **Behavior**
> - Klik baris "Perlu Tindakan" → halaman terkait dengan filter terpasang (mis. `/admin/soal?status=draf`)

> **Wireframe: Bank Soal (`/admin/soal`)**
>
> **Layout**
> - Kerangka backoffice. Tab "Soal" dan "Topik"
>
> **Komponen**
> - Judul "Bank Soal", tombol sekunder "Impor Excel", tombol primer "Tambah Soal"
> - Baris pencarian dan filter (FR-KON-003)
> - Tabel dengan checkbox per baris dan bar aksi massal yang muncul saat ada baris terpilih
> - Tab Topik: tiga kelompok subtes berisi daftar topik dengan aksi ubah/hapus dan tombol "Tambah Topik" (FR-KON-008)
>
> **Behavior**
> - Klik baris → `/admin/soal/{id}`
> - Filter tersimpan di URL

> **Wireframe: Impor Soal (`/admin/soal/impor`)**
>
> **Layout**
> - Kerangka backoffice. Konten satu kolom dengan 3 langkah: Unggah → Periksa → Selesai
>
> **Komponen**
> - Langkah Unggah: tombol "Unduh Template", area drag & drop file, dan teks batas file
> - Langkah Periksa: ringkasan valid/error, tabel pratinjau (kolom: Baris, Subtes, Topik, Cuplikan Soal, Status, Alasan), toggle "Tampilkan hanya error", tombol "Unduh Baris Error", tombol primer "Impor N Soal Valid"
> - Langkah Selesai: "N soal berhasil diimpor sebagai Draf." dan tombol "Tinjau di Bank Soal" → `/admin/soal?status=draf`
>
> **Behavior**
> - Tombol impor disabled jika tidak ada baris valid
> - Mengganti file kembali ke langkah Unggah

> **Wireframe: Editor Soal (`/admin/soal/{id}`)**
>
> **Layout**
> - Kerangka backoffice. Desktop: form (kiri, flex) dan panel pratinjau 400px (kanan) yang bisa disembunyikan
>
> **Komponen**
> - Breadcrumb "Bank Soal / Soal #ID", badge status
> - Dropdown Subtes dan Topik
> - Editor rich text Teks Soal
> - Lima baris opsi A–E, masing-masing berisi field teks, tombol tambah gambar, dan radio Kunci (TWK/TIU) atau dropdown Bobot 1–5 (TKP)
> - Editor rich text Pembahasan
> - Panel pratinjau dengan toggle "Layar CAT"/"Pembahasan" dan "Terang"/"Gelap"
> - Bar aksi sticky di bawah: "Hapus" (teks `--color-danger`, bila diizinkan), "Simpan Draf", "Simpan & Tayangkan"
>
> **Behavior**
> - Input kunci/bobot berganti otomatis saat Subtes diubah
> - Validasi field wajib dijalankan saat menyimpan. Field yang salah disorot, dan halaman menggulir ke field pertama yang salah
> - Meninggalkan halaman dengan perubahan belum tersimpan memunculkan dialog "Buang perubahan?"

> **Wireframe: Kelola Paket Tryout (`/admin/tryout`)**
>
> **Layout**
> - Kerangka backoffice. Tampilan daftar, dan form paket dalam halaman yang sama (`?paket={id}`)
>
> **Komponen**
> - Daftar paket dengan drag handle urutan dan kolom sesuai FR-KON-005
> - Form paket: field Nama, Jenis, Versi Aturan CAT; tiga seksi subtes berisi penghitung, daftar soal terpilih dengan drag handle dan toggle Contoh Pembahasan (paket Gratis), serta tombol "Tambah Soal" yang membuka dialog pemilih soal Tayang dengan pencarian dan filter Topik
> - Panel kelengkapan: daftar syarat tayang dengan centang atau silang
> - Tombol "Simpan Draf", "Tayangkan Paket", "Duplikat Paket", "Tarik ke Draf"
>
> **Drag & Drop**
> - Handle berupa ikon enam titik di kiri baris. Saat diseret, posisi tujuan ditandai garis `--color-primary`
> - Drag & drop hanya bisa dilakukan di dalam satu daftar (urutan paket, atau soal di dalam subtes yang sama)
> - Paket Tayang: drag handle soal disembunyikan
>
> **Behavior**
> - Penghitung berubah `--color-success` saat jumlah soal sudah pas
> - Kondisi tombol tayang sesuai FR-KON-005

> **Wireframe: Aturan CAT (`/admin/aturan-cat`)**
>
> **Layout**
> - Kerangka backoffice. Daftar versi (kiri, 320px) dan detail versi terpilih (kanan)
>
> **Komponen**
> - Daftar versi: nama, badge "Aktif", jumlah paket yang memakai
> - Detail: field sesuai FR-KON-006 dalam tabel per subtes (Jumlah Soal, Nilai Benar, Nilai Salah, Passing Grade) dan field Durasi Total
> - Tombol "Buat Versi Baru", "Jadikan Aktif", "Simpan"
>
> **Behavior**
> - Versi yang sudah dipakai paket ditampilkan read-only dengan keterangan "Dipakai N paket. Buat versi baru untuk mengubah."
> - "Jadikan Aktif" → dialog konfirmasi "Versi ini akan menjadi default untuk paket baru. Paket yang sudah ada tidak berubah."

> **Wireframe: Kelola Modul Belajar (`/admin/modul`)**
>
> **Layout**
> - Kerangka backoffice. Tab TWK / TIU / TKP berisi daftar bab. Form bab dalam halaman yang sama (`?bab={id}`)
>
> **Komponen**
> - Daftar bab dengan drag handle urutan dan kolom sesuai FR-KON-007, serta tombol "Tambah Bab"
> - Form bab dengan field sesuai FR-KON-007 dan editor rich text lebar penuh
> - Bar aksi sticky: "Pratinjau", "Simpan Draf", "Simpan & Tayangkan"
>
> **Behavior**
> - Slug terisi otomatis saat judul diketik, kecuali sudah diubah manual
> - Slug yang bentrok → pesan di bawah field: "Slug sudah dipakai bab lain."

## 9.4 Aturan Bisnis Modul

| Kode | Aturan | Konsekuensi |
|---|---|---|
| RB-KON-001 | Semua konten (soal, bab modul, info rekrutmen) dibuat atau diimpor sebagai Draf dan baru dilihat peserta setelah ditayangkan Admin | Level **Draf** §1.4 |
| RB-KON-002 | Paket Tryout hanya boleh berisi soal Tayang, dan jumlahnya harus tepat sesuai versi Aturan CAT paket | Tombol tayang disabled (FR-KON-005) |
| RB-KON-003 | Perubahan soal setelah dipakai sesi tidak mengubah skor sesi yang sudah ditutup. Pembahasan menampilkan versi soal terbaru | Skor tersimpan permanen (FR-TRY-008) |
| RB-KON-004 | Versi Aturan CAT yang sudah dipakai paket bersifat tetap | Perubahan aturan dilakukan lewat versi baru (FR-KON-006) |

## 9.5 Ketergantungan

- Bergantung pada: AUT (peran Admin), penyimpanan file VPS (gambar)
- Menjadi prasyarat bagi: TRY, HSL, MDL

---

# 10. MODUL: Info Rekrutmen

## 10.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-INF-001** | Sebagai **Pengunjung**, saya ingin membaca info rekrutmen CPNS terbaru agar tidak ketinggalan jadwal seleksi. | FR-INF-001, FR-INF-002 |
| **US-INF-002** | Sebagai **Admin**, saya ingin menulis dan menayangkan info rekrutmen dengan tautan ke sumber resmi agar informasinya bisa dipercaya. | FR-INF-003 |

## 10.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-INF-001** | **Daftar Info Rekrutmen** | Daftar artikel info rekrutmen berstatus Tayang. | • Akses level **Publik** §1.4<br>• Filter kategori: "Semua", "Pengumuman", "Jadwal", "Tips"<br>• Kartu berisi badge kategori, judul, ringkasan, dan tanggal terbit. Urut tanggal terbit terbaru, paginasi §2.4<br>• Info berkategori Jadwal yang punya Tanggal Acara di masa depan tampil di blok "Jadwal Terdekat" di atas daftar, maksimal 3 item, urut tanggal terdekat<br>• Jika belum ada info → state kosong §2.4: "Belum ada info" / "Info rekrutmen akan muncul di sini." | BR-007 | Tinggi |
| **FR-INF-002** | **Detail Info Rekrutmen** | Halaman satu artikel info. | • Menampilkan kategori, judul, tanggal terbit, tanggal diperbarui (bila berbeda), Tanggal Acara (kategori Jadwal), isi, dan kotak "Sumber Resmi" berisi tautan yang dibuka di tab baru<br>• Di bawah isi: banner "Siap menghadapi SKD? Coba tryout gratis." dengan tombol "Coba Tryout Gratis" (tujuan sesuai FR-BRD-001)<br>• Meta judul, deskripsi (dari ringkasan), dan gambar Open Graph terisi untuk dibagikan<br>• Slug tidak ditemukan atau masih Draf → halaman 404 | BR-007 | Tinggi |
| **FR-INF-003** | **Kelola Info Rekrutmen** | Admin membuat dan menayangkan info. | • Daftar info: Judul, Kategori, Status, Tanggal Terbit. Pencarian judul, filter Kategori dan Status<br>• Form: Judul (wajib, maks. 120 karakter), Slug (otomatis, unik), Kategori (wajib), Ringkasan (wajib, maks. 160 karakter), Isi (rich text), Tautan Sumber Resmi (URL, wajib), Tanggal Acara (tanggal, wajib jika kategori Jadwal), Gambar Sampul (opsional, JPG/PNG/WebP maks. 1 MB)<br>• Tombol "Simpan Draf" dan "Simpan & Tayangkan". Tanggal Terbit terisi saat pertama kali ditayangkan<br>• Hapus info lewat dialog destruktif §2.4 | BR-007 | Tinggi |

## 10.3 Wireframe

> **Wireframe: Info Rekrutmen (`/info`)**
>
> **Layout**
> - Header global. Satu kolom, lebar maksimum `--content-max-width`
>
> **Komponen**
> - Judul "Info Rekrutmen CPNS"
> - Blok "Jadwal Terdekat": daftar baris berisi tanggal besar, judul, dan tautan
> - Chip filter kategori
> - Grid kartu §2.2 dan paginasi
>
> **Behavior**
> - Filter tersimpan di URL dan memperbarui daftar tanpa reload
> - Halaman dirender di server agar dapat diindeks mesin pencari

> **Wireframe: Detail Info Rekrutmen (`/info/{slug}`)**
>
> **Layout**
> - Header global. Satu kolom artikel dengan lebar maksimum 720px
>
> **Komponen**
> - Breadcrumb "Info Rekrutmen / Kategori"
> - Badge kategori, judul `--text-h1`, baris tanggal
> - Gambar sampul (bila ada)
> - Isi artikel
> - Kotak "Sumber Resmi" dengan border `--color-info`
> - Banner ajakan tryout
>
> **Behavior**
> - Tautan sumber dibuka di tab baru dengan `rel="noopener"`

> **Wireframe: Kelola Info Rekrutmen (`/admin/info`)**
>
> **Layout**
> - Kerangka backoffice. Daftar dan form dalam halaman yang sama (`?info={id}`)
>
> **Komponen**
> - Judul "Info Rekrutmen" dan tombol primer "Tambah Info"
> - Baris pencarian dan filter, lalu tabel (FR-INF-003)
> - Form dengan field sesuai FR-INF-003 dan bar aksi sticky
>
> **Behavior**
> - Field Tanggal Acara muncul hanya saat kategori Jadwal dipilih
> - Slug otomatis seperti FR-KON-007

## 10.4 Ketergantungan

- Menjadi prasyarat bagi: BRD (Info Rekrutmen Terbaru di beranda)

---

# 11. MODUL: Cek Formasi

## 11.1 User Stories

| ID | User Story | Catatan |
|---|---|---|
| **US-FRM-001** | Sebagai **Pengunjung**, saya ingin mencari formasi sesuai pendidikan dan lokasi saya agar tahu instansi mana yang bisa saya lamar. | FR-FRM-001 |
| **US-FRM-002** | Sebagai **Admin**, saya ingin mengimpor data formasi per periode seleksi agar pencarian formasi sesuai pengumuman resmi. | FR-FRM-002 |

## 11.2 Functional Requirements

| Kode FR | Fitur | Deskripsi Fungsional | Acceptance Criteria | Ref BR | Prio |
|---|---|---|---|---|---|
| **FR-FRM-001** | **Pencarian Formasi** | Pencarian data formasi periode aktif. | • Akses level **Publik** §1.4<br>• Field "Jurusan / Kualifikasi Pendidikan" (teks, pencarian sebagian kata) dan filter Jenjang (SMA/SMK, D3, S1/D4, S2), Instansi (dropdown dengan pencarian), Lokasi (provinsi), Jenis Formasi<br>• Tombol "Cari Formasi". Hasil berupa tabel kolom: Instansi, Jabatan, Kualifikasi Pendidikan, Lokasi, Jenis Formasi, Jumlah Kebutuhan. Paginasi §2.4<br>• Ringkasan hasil: "N formasi ditemukan · Periode: nama periode aktif"<br>• Keterangan tetap di atas hasil: "Data disalin dari pengumuman resmi dan bisa berbeda. Pastikan kembali di SSCASN BKN." dengan tautan ke `https://sscasn.bkn.go.id`<br>• Jika belum ada data periode aktif → state kosong §2.4: "Data formasi belum tersedia" / "Formasi akan ditampilkan setelah pengumuman resmi seleksi." / tombol "Lihat Info Rekrutmen" → `/info`<br>• Jika tidak ada hasil → state kosong: "Formasi tidak ditemukan" / "Coba kata kunci jurusan lain atau kurangi filter." | BR-007 | Sedang |
| **FR-FRM-002** | **Impor Formasi** | Admin mengimpor data formasi dari Excel per periode. | • Form periode: Nama Periode (wajib, mis. "CPNS 2026"), Tautan Sumber Resmi (URL, wajib)<br>• "Unduh Template" `.xlsx` berkolom: Instansi, Jabatan, Jenjang, Kualifikasi Pendidikan, Provinsi, Lokasi Penempatan, Jenis Formasi, Jumlah Kebutuhan<br>• Unggah `.xlsx` maksimal 20 MB. Validasi per baris seperti FR-KON-002: kolom wajib, Jenjang dari daftar yang valid, dan Jumlah Kebutuhan berupa bilangan bulat > 0<br>• Pratinjau "N valid · N error" dan tombol "Impor N Baris Valid". Impor ke periode yang sama mengganti seluruh data periode itu setelah dialog konfirmasi "Ganti data formasi periode ini?"<br>• Satu periode ditandai "Aktif" dan dipakai di `/formasi` | BR-007 | Sedang |

## 11.3 Wireframe

> **Wireframe: Cek Formasi (`/formasi`)**
>
> **Layout**
> - Header global. Satu kolom, lebar maksimum `--content-max-width`
>
> **Komponen**
> - Judul "Cek Formasi CPNS" dan nama periode aktif
> - Panel pencarian `--color-surface`: field jurusan selebar panel, lalu baris filter (4 dropdown) dan tombol primer "Cari Formasi". Di mobile, filter dilipat ke tombol "Filter"
> - Keterangan sumber data (FR-FRM-001)
> - Tabel hasil. Di mobile, setiap hasil berupa kartu berisi Jabatan, Instansi, Lokasi, dan Jumlah
>
> **Behavior**
> - Parameter pencarian tersimpan di URL sehingga hasil bisa dibagikan
> - Hasil dimuat dengan skeleton baris tabel

> **Wireframe: Impor Formasi (`/admin/formasi`)**
>
> **Layout**
> - Kerangka backoffice. Daftar periode di atas, dan alur impor 3 langkah seperti `/admin/soal/impor` di bawahnya
>
> **Komponen**
> - Tabel periode: Nama, Jumlah Baris, Diimpor, Status ("Aktif"/—), aksi "Jadikan Aktif" dan "Impor Ulang"
> - Tombol primer "Periode Baru" → form periode
> - Alur impor: Unggah → Periksa → Selesai (FR-FRM-002)
>
> **Behavior**
> - Impor ulang ke periode yang sudah berisi data memunculkan dialog penggantian (FR-FRM-002)
> - "Jadikan Aktif" langsung mengganti data di `/formasi`

## 11.4 Ketergantungan

- Bergantung pada: data pengumuman resmi yang disalin Admin. Tidak ada integrasi langsung dengan SSCASN BKN (§1.9)

---

# LAMPIRAN

## A. Matriks Peran × Fitur

| Fitur | PUB | GRT | PRM | ADM |
|---|:---:|:---:|:---:|:---:|
| Beranda & halaman legal (FR-BRD-001, FR-BRD-002) | ✓ | ✓ | ✓ | ✓ |
| Daftar & masuk (FR-AUT-001, FR-AUT-002, FR-AUT-004, FR-AUT-005) | ✓ | — | — | — |
| Verifikasi email (FR-AUT-003) | — | ✓ | ✓ | — |
| Akun, perangkat & keluar (FR-AUT-006 s.d. FR-AUT-009) | — | ✓ | ✓ | — |
| Kelola pengguna dan hak subjek data (FR-AUT-010, FR-AUT-011, FR-AUT-013) | — | — | — | ✓ |
| Dasbor peserta & status paket (FR-BRD-003, FR-BRD-004) | — | ✓ | ✓ | — |
| Daftar tryout (FR-TRY-001) | — | ✓ | ✓ | — |
| Mengerjakan tryout Gratis (FR-TRY-002 s.d. FR-TRY-008) | — | ✓ | ✓ | — |
| Mengerjakan tryout Premium (FR-TRY-002 s.d. FR-TRY-008) | — | — | ✓ | — |
| Hasil tryout (FR-HSL-001) | — | ✓ | ✓ | — |
| Contoh Pembahasan (FR-HSL-003) | — | ✓ | ✓ | — |
| Pembahasan lengkap (FR-HSL-002) | — | — | ✓ | — |
| Ranking paket Gratis (FR-HSL-004) | — | ✓ | ✓ | — |
| Ranking paket Premium (FR-HSL-004) | — | — | ✓ | — |
| Riwayat & tren skor (FR-HSL-005) | — | ✓ | ✓ | — |
| Analisis kelemahan (FR-HSL-006) | — | — | ✓ | — |
| Daftar modul belajar (FR-MDL-001) | — | R | ✓ | — |
| Materi bab & tandai selesai (FR-MDL-002, FR-MDL-003) | — | — | ✓ | — |
| Halaman paket (FR-PKT-001) | ✓ | ✓ | ✓ | — |
| Beli di Lynk.id & klaim nomor transaksi (FR-PKT-002, FR-PKT-004) | — | ✓ | ✓ | — |
| Transaksi, klaim manual & pengaturan paket (FR-PKT-006 s.d. FR-PKT-008) | — | — | — | ✓ |
| Dasbor admin (FR-KON-001) | — | — | — | ✓ |
| Bank soal, impor & editor soal (FR-KON-002 s.d. FR-KON-004) | — | — | — | ✓ |
| Paket tryout & Aturan CAT (FR-KON-005, FR-KON-006) | — | — | — | ✓ |
| Modul belajar & topik (FR-KON-007, FR-KON-008) | — | — | — | ✓ |
| Jadwal pemeliharaan (FR-KON-009) | — | — | — | ✓ |
| Membaca info rekrutmen (FR-INF-001, FR-INF-002) | ✓ | ✓ | ✓ | ✓ |
| Kelola info rekrutmen (FR-INF-003) | — | — | — | ✓ |
| Cek formasi (FR-FRM-001) | ✓ | ✓ | ✓ | ✓ |
| Impor formasi (FR-FRM-002) | — | — | — | ✓ |

Keterangan: ✓ = punya akses · — = tidak punya akses · R = hanya baca (daftar isi tanpa materi). Kolom = kode peran di §1.3, persis.

## B. Matriks Ketertelusuran

| BR | US | FR | Modul |
|---|---|---|---|
| BR-001 | US-TRY-002, US-TRY-003, US-TRY-006, US-HSL-001, US-KON-005 | FR-TRY-002, FR-TRY-003, FR-TRY-004, FR-TRY-005, FR-TRY-008, FR-HSL-001, FR-KON-005 | Tryout CAT, Hasil, Manajemen Konten |
| BR-002 | US-TRY-006, US-KON-006 | FR-TRY-008, FR-KON-006 | Tryout CAT, Manajemen Konten |
| BR-003 | US-BRD-004, US-TRY-001, US-HSL-002, US-HSL-003, US-HSL-006, US-MDL-001, US-MDL-003, US-PKT-001, US-PKT-002, US-PKT-003, US-PKT-004, US-PKT-007, US-KON-001, US-KON-005 | FR-BRD-004, FR-TRY-001, FR-HSL-002, FR-HSL-003, FR-HSL-006, FR-MDL-001, FR-MDL-002, FR-PKT-001, FR-PKT-004, FR-PKT-005, FR-PKT-008, FR-KON-001, FR-KON-005 | Beranda, Tryout CAT, Hasil, Modul Belajar, Paket, Manajemen Konten |
| BR-004 | US-PKT-002, US-PKT-003, US-PKT-005, US-PKT-006 | FR-PKT-002, FR-PKT-003, FR-PKT-004, FR-PKT-006, FR-PKT-007 | Paket & Aktivasi |
| BR-005 | US-AUT-005 | FR-AUT-006, FR-AUT-007 | Autentikasi & Akun |
| BR-006 | US-KON-002, US-KON-003, US-KON-004, US-KON-005, US-KON-007 | FR-KON-002, FR-KON-003, FR-KON-004, FR-KON-005, FR-KON-007 | Manajemen Konten |
| BR-007 | US-BRD-001, US-INF-001, US-INF-002, US-FRM-001, US-FRM-002 | FR-BRD-001, FR-INF-001, FR-INF-002, FR-INF-003, FR-FRM-001, FR-FRM-002 | Beranda, Info Rekrutmen, Cek Formasi |
| BR-008 | US-HSL-004 | FR-HSL-004 | Hasil, Pembahasan & Ranking |

> FR tanpa Ref BR (mis. seluruh FR-AUT selain FR-AUT-006/007, FR-TRY-006/007, FR-HSL-005, FR-MDL-003, FR-KON-008, FR-BRD-002/003/005) lahir dari kebutuhan teknis atau UX.

## C. Integrasi Sistem Eksternal

| Sistem | Jenis Integrasi | Data yang Dipertukarkan | Penanganan Gagal |
|---|---|---|---|
| Lynk.id | Webhook masuk ke `POST /api/webhooks/lynk` (FR-PKT-003), dan tautan keluar ke halaman produk (FR-PKT-002) | Masuk: `refId`, `grandTotal`, `message_id`, header `X-Lynk-Signature`, payload mentah. Keluar: tidak ada | Signature tidak valid → 401 dan dicatat. Webhook terlambat → peserta diminta mencoba klaim lagi 5 menit kemudian (FR-PKT-004). Webhook tidak pernah tiba → Admin klaim manual setelah memeriksa dashboard Lynk.id (FR-PKT-007) |
| Google OAuth | OAuth 2.0 / OpenID Connect (FR-AUT-001) | Nama, email, status email terverifikasi | Gagal atau timeout → state error §2.4 dengan tawaran masuk lewat email (FR-AUT-001) |
| Layanan SMTP | Pengiriman email keluar | Email verifikasi, reset kata sandi, pengingat masa aktif | Gagal kirim → dicoba ulang 3 kali dengan jeda 1, 5, dan 15 menit, lalu dicatat di log. Peserta bisa memakai "Kirim Ulang Email" (FR-AUT-003) |

## D. Riwayat Revisi

| Versi | Tanggal | Perubahan | Penyusun |
|---|---|---|---|
| 1.0 | 30-11-2026 | Versi awal; nama produk ASN Keren; keputusan setup (shadcn/ui, Prisma, VPS 2 vCPU/4 GB, SMTP hosting domain) dan aturan modul ditetapkan | Rafi |

## E. Daftar Periksa Sebelum Dokumen Disetujui

- [x] Semua peran di §1.3 muncul minimal satu kali di user story
- [x] Semua level akses di §1.4 punya FR visibilitas yang merujuknya (Publik: FR-INF-001, FR-FRM-001; Peserta: FR-HSL-004; Premium: FR-TRY-001, FR-HSL-002, FR-HSL-003, FR-HSL-006, FR-MDL-001, FR-MDL-002, FR-AUT-012; Draf: FR-TRY-001, RB-KON-001)
- [x] Tiap user story punya minimal satu FR turunan
- [x] Tiap FR punya Acceptance Criteria yang bisa diuji lulus/tidak lulus
- [x] Tiap halaman di §1.7 punya blok wireframe dengan Layout, Komponen, Behavior
- [x] Tidak ada nomor US/FR yang duplikat atau terlewat
- [ ] Copywriting final sudah tertulis, bukan placeholder (tersisa isi FAQ dan dokumen hukum, lihat Lampiran F)
- [x] State kosong, memuat, dan error terdefinisi untuk halaman yang menampilkan data
- [x] Warna dan ukuran di modul merujuk token §2.2; kontras ≥ 4,5:1 di semua mode yang didukung
- [x] §1.9 Di Luar Ruang Lingkup sudah diisi
- [ ] Lampiran F kosong (semua penanda konfirmasi sudah diputuskan)

## F. Hal yang Perlu Dikonfirmasi

Dasar riset untuk butir 3–7 ada di `docs/RISET.md`.

| No | Lokasi | Asumsi yang Dipakai | Pertanyaan | Tenggat |
|---|---|---|---|---|
| 1 | FR-PKT-004 | Nomor transaksi = `refId` webhook dan tercantum di email bukti Lynk.id | Lakukan satu transaksi uji: di mana nomor transaksi tampil bagi pembeli, dan apa saja isi payload webhook (termasuk ada/tidaknya email pembeli)? | Minggu pertama, sebelum modul PKT dikerjakan |
| 2 | FR-AUT-004, §2.1 | Email bantuan `bantuan@<domain>` | Domain resmi ASN Keren yang dipakai? | Sebelum setup SMTP dan Google OAuth produksi |
| 3 | §1.2 | Rilis kilat sebelum SKD 2–21 Februari 2027 | Rilis kilat (lingkup dipangkas) paling lambat 18 Januari 2027, atau rilis penuh sekitar akhir Maret 2027 setelah SKD? | Sekarang: menentukan urutan kerja di CLAUDE.md |
| 4 | §1.9 | Hanya ambang batas kebutuhan umum | Perlu dukungan ambang batas formasi khusus (kumulatif + TIU minimal) di rilis pertama? | Sebelum modul TRY dan HSL |
| 5 | FR-BRD-002 | Draf S&K dan Kebijakan Privasi di `content/legal/`; usulan pengembalian dana penuh ≤ 7 hari bila belum diklaim | Setujui kebijakan pengembalian dana, lengkapi identitas pengelola (nama, alamat, NIB, email bantuan dan privasi), lalu tinjau ke konsultan hukum | Sebelum rilis |
| 6 | §2.1 Hosting | VPS di Indonesia | Penyedia dan lokasi VPS? | Sebelum deploy |
| 7 | NFR-004 | Jendela maintenance usulan riset | Setuju dengan jendela dan masa beku SKD? | Sebelum rilis |
| 8 | Di luar PRD | — | Pendaftaran PSE Lingkup Privat di OSS (butuh NIB) dan pemeriksaan kewajiban Pejabat Pelindungan Data (UU PDP Pasal 53) bersama konsultan | Sebelum rilis |
