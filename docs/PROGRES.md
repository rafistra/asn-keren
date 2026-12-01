# Progres Pembangunan ASN Keren

Dibuat dari CLAUDE.md §11. Status: `[ ]` belum, `[~]` sedang dikerjakan, `[x]` selesai (semua AC punya test lulus atau tercatat "diuji manual").

Mulai: 30-11-2026.

> **Arsip.** Pembangunan selesai 30-11-2026. Status menuju rilis ada di [`CHECKLIST-RILIS.md`](CHECKLIST-RILIS.md).

## 0. Fondasi

- [x] Proyek Next.js 16 + TypeScript strict + pnpm
- [x] Tailwind v4 + token design system di `app/globals.css` + pemetaan tema shadcn/ui
- [x] shadcn/ui (Base UI) + komponen dasar
- [x] Prisma + PostgreSQL via Docker Compose (`docker-compose.dev.yml`, Mailpit)
- [x] Better Auth (email + kata sandi, Google, sesi DB)
- [x] Layout publik / peserta / ujian / admin
- [x] Komponen pola state §2.4 (kosong, memuat, error, konfirmasi destruktif, toast, paginasi)
- [x] Logo + toggle tema (tanpa kilatan)
- [x] `pnpm check` (typecheck + lint + vitest) hijau

## 1. AUT — Autentikasi & Akun

- [x] FR-AUT-001 — Daftar & Masuk dengan Google
- [x] FR-AUT-002 — Daftar dengan Email
- [x] FR-AUT-003 — Verifikasi Email
- [x] FR-AUT-004 — Masuk dengan Email
- [x] FR-AUT-005 — Lupa Kata Sandi
- [x] FR-AUT-006 — Batas 2 Sesi Aktif
- [x] FR-AUT-007 — Daftar Perangkat Aktif
- [x] FR-AUT-008 — Pengaturan Akun
- [x] FR-AUT-009 — Keluar
- [x] FR-AUT-010 — Kelola Pengguna
- [x] FR-AUT-011 — Nonaktifkan & Aktifkan Akun
- [x] FR-AUT-012 — Proteksi Route per Peran
- [x] FR-AUT-013 — Hak Subjek Data

## 2. KON — Manajemen Konten

- [x] FR-KON-001 — Dasbor Admin
- [x] FR-KON-002 — Impor Soal dari Excel
- [x] FR-KON-003 — Bank Soal
- [x] FR-KON-004 — Editor Soal & Status
- [x] FR-KON-005 — Kelola Paket Tryout
- [x] FR-KON-006 — Aturan CAT
- [x] FR-KON-007 — Kelola Modul Belajar
- [x] FR-KON-008 — Kelola Topik
- [x] FR-KON-009 — Jadwal Pemeliharaan

## 3. TRY — Tryout CAT

- [x] FR-TRY-001 — Daftar Tryout
- [x] FR-TRY-002 — Petunjuk & Mulai Sesi
- [x] FR-TRY-003 — Tampilan Soal & Menjawab
- [x] FR-TRY-004 — Navigasi Nomor & Ragu-ragu
- [x] FR-TRY-005 — Timer & Akhiri Tes
- [x] FR-TRY-006 — Autosave & Lanjutkan Sesi
- [x] FR-TRY-007 — Ulangi Tryout
- [x] FR-TRY-008 — Penilaian

## 4. HSL — Hasil, Pembahasan & Ranking

- [x] FR-HSL-001 — Halaman Hasil
- [x] FR-HSL-002 — Pembahasan
- [x] FR-HSL-003 — Contoh Pembahasan untuk GRT
- [x] FR-HSL-004 — Ranking Tryout
- [x] FR-HSL-005 — Riwayat
- [x] FR-HSL-006 — Analisis Kelemahan

## 5. PKT — Paket & Aktivasi

- [x] FR-PKT-001 — Halaman Paket
- [x] FR-PKT-002 — Tautan Pembelian Lynk.id
- [x] FR-PKT-003 — Penerimaan Webhook Lynk.id
- [x] FR-PKT-004 — Klaim Nomor Transaksi
- [x] FR-PKT-005 — Pengingat & Berakhirnya Masa Aktif
- [x] FR-PKT-006 — Daftar Transaksi Admin
- [x] FR-PKT-007 — Klaim Manual oleh Admin
- [x] FR-PKT-008 — Pengaturan Paket

## 6. MDL — Modul Belajar

- [x] FR-MDL-001 — Daftar Modul Belajar
- [x] FR-MDL-002 — Materi Bab
- [x] FR-MDL-003 — Tandai Selesai

## 7. BRD — Beranda & Dasbor

- [x] FR-BRD-001 — Beranda Publik
- [x] FR-BRD-002 — Halaman Legal
- [x] FR-BRD-003 — Dasbor Peserta
- [x] FR-BRD-004 — Status Paket di Dasbor
- [x] FR-BRD-005 — Header & Navigasi Global

## 8. INF — Info Rekrutmen

- [x] FR-INF-001 — Daftar Info Rekrutmen
- [x] FR-INF-002 — Detail Info Rekrutmen
- [x] FR-INF-003 — Kelola Info Rekrutmen

## 9. FRM — Cek Formasi

- [x] FR-FRM-001 — Pencarian Formasi
- [x] FR-FRM-002 — Impor Formasi

## 10. Penutup

- [x] Worker: tutup sesi kedaluwarsa (tiap menit)
- [x] Worker: pengingat masa aktif 7 dan 1 hari
- [x] Worker: percobaan ulang email (1, 5, 15 menit)
- [x] Dockerfile, `docker-compose.yml`, Caddyfile
- [x] `docs/DEPLOY.md` (VPS, backup harian retensi 14 hari, DNS email)
- [x] Uji beban 500 sesi bersamaan (NFR-007)

## Diuji manual

(AC yang tidak bisa diotomasi beserta alasannya.)

- FR-AUT-001 — Alur OAuth Google (layar persetujuan, batal, gagal) butuh akun dan kredensial Google sungguhan, sehingga tidak bisa dijalankan di CI. Yang diuji otomatis: konfigurasi penautan akun (RB-AUT-001) dan copywriting pesan. Uji manual: masuk dengan Google untuk email baru, email yang sudah terdaftar lewat email + kata sandi, dan menekan "Batal" di layar Google.

- FR-TRY-006 — Peringatan bawaan browser saat menutup tab: dipicu lewat `beforeunload` dan terlihat di e2e (dialog diterima otomatis saat muat ulang), tetapi isi dialognya dikendalikan browser sehingga tidak bisa dicocokkan teksnya.
- FR-TRY-004 — Panel nomor sebagai drawer bawah di bawah 1024px: diperiksa manual lewat tangkapan layar 390px (tombol "Daftar Soal" membuka drawer).

- FR-AUT-013 — "Penghapusan selesai paling lambat 30 hari, termasuk dari cadangan (retensi 14 hari)": data utama dihapus seketika; salinan di cadangan hilang sendiri setelah 14 hari rotasi backup (lihat `docs/DEPLOY.md`). Ini prosedur operasional, bukan perilaku aplikasi.

## Catatan sesi

- 30-11-2026: PROGRES.md dibuat. Mulai dari Fondasi.
- 30-11-2026: Semua modul §11 selesai berurutan (Fondasi → AUT → KON → TRY → HSL → PKT → MDL → BRD → INF → FRM → Penutup).

## Lampiran E PRD sebagai checklist implementasi

- [x] Semua peran di §1.3 punya jalur di aplikasi: Pengunjung (beranda, info, formasi, paket), Peserta Gratis dan Premium (satu akun, status dari `premiumSampai`), Admin (backoffice `/admin`, dibuat lewat seed).
- [x] Semua level akses §1.4 ditegakkan di server lewat satu fungsi `bolehAkses()` (`lib/akses.ts`): Publik (FR-INF-001, FR-FRM-001), Peserta (FR-HSL-004), Premium termasuk pengecualian Contoh Pembahasan (FR-TRY-001, FR-HSL-002/003/006, FR-MDL-001/002, FR-AUT-012), Draf (RB-KON-001: semua kueri peserta/publik memfilter `TAYANG`).
- [x] Setiap user story punya FR yang terimplementasi (57 FR, semua `[x]` di atas).
- [x] Setiap FR punya test yang lulus untuk AC-nya (nama test memuat kode FR), kecuali yang tercatat di "Diuji manual".
- [x] Setiap halaman di §1.7 dibangun dari blok wireframe-nya; halaman bermockup (Beranda, Dasbor, Layar CAT terang/gelap/mobile, Hasil, Pembahasan, Klaim) dibandingkan lewat tangkapan layar.
- [x] Tidak ada nomor FR yang terlewat (dicocokkan dengan daftar FR yang diekstrak dari PRD).
- [ ] Copywriting final sudah tertulis, bukan placeholder — **belum**: dokumen hukum masih memuat placeholder identitas pengelola dan tanggal berlaku (Lampiran F no. 5), dan jawaban FAQ pembayaran di `/paket` ditulis sendiri (lihat KEPUTUSAN.md). Copywriting AC lain disalin persis.
- [x] State kosong, memuat (skeleton dasbor dan formasi), dan error (alert + "Coba Lagi") memakai komponen §2.4 yang sama di `components/pola/`.
- [x] Warna dan ukuran memakai token §2.2 (palet Tailwind bawaan dihapus); kontras mengikuti nilai token yang sudah diverifikasi di `tokens.json` untuk terang dan gelap.
- [x] §1.9 Di Luar Ruang Lingkup dipatuhi: tidak ada SKB/PPPK, aplikasi native, AI di aplikasi, payment gateway, pencocokan email Lynk, sinkronisasi SSCASN, forum, peran penulis terpisah, atau ambang formasi khusus.
- [ ] Lampiran F kosong — **belum**: lihat "Masih menunggu" di bawah.

## Ringkasan akhir (30-11-2026)

**Selesai**

- 57 dari 57 FR (AUT 13, BRD 5, TRY 8, HSL 6, MDL 3, PKT 8, KON 9, INF 3, FRM 2) beserta aturan bisnisnya.
- Test: **190 test Vitest** (20 berkas: unit + integrasi terhadap PostgreSQL uji, termasuk klaim bersamaan pada refId yang sama, satu sesi berjalan per peserta, batas 2 sesi login, dan penutupan sesi kedaluwarsa) dan **10 test Playwright** yang mencakup keempat alur inti CLAUDE.md §9. Semua lulus; `pnpm check` hijau.
- Penutup: worker (`scripts/worker.ts`: tutup sesi tiap menit, kirim ulang email 1/5/15 menit, pengingat masa aktif 00.05 WITA), `Dockerfile` (image app dan worker, sudah diuji `docker build`), `docker-compose.yml` (2 replika app, worker, db, backup 14 hari, Caddy), `Caddyfile`, `docs/DEPLOY.md`, dan uji beban 500 peserta (`scripts/uji-beban.ts`; hasil di DEPLOY.md §10: simpan jawaban p95 121 ms, nol galat, dengan 2 replika).

**Diuji manual / belum bisa diotomasi**

- Alur OAuth Google sungguhan (butuh kredensial Google; konfigurasi penautan akun diuji otomatis).
- Peringatan bawaan browser saat menutup Layar CAT dan tampilan drawer mobile (lihat bagian "Diuji manual").
- Uji beban dijalankan di mesin pengembang, belum di VPS 2 vCPU / 4 GB.

**Masih menunggu (CLAUDE.md §12, PRD Lampiran F)**

1. **Payload webhook Lynk.id** — pemetaan ada di `parseLynkPayload()` (`lib/lynk.ts`) dengan fixture perkiraan bertanda `_catatan`. Setelah transaksi uji: ganti fixture, sesuaikan fungsi itu, dan ganti ilustrasi email bukti di `/paket/klaim`. Klaim manual Admin sudah berfungsi tanpa menunggu ini.
2. **Domain resmi** — semua URL dan alamat email dari env (`APP_URL`, `EMAIL_FROM`, `EMAIL_BANTUAN`, `EMAIL_PRIVASI`, `DOMAIN`); URL produk Lynk.id diatur Admin.
3. **Rilis kilat sebelum SKD** — belum diputuskan; seluruh lingkup sudah dibangun.
4. **Formasi khusus** — di luar cakupan rilis pertama (§1.9); penilaian hanya ambang kebutuhan umum.
5. **Dokumen hukum** — draf dirender apa adanya; identitas pengelola, tanggal berlaku, dan kebijakan pengembalian dana menunggu pemilik produk dan konsultan hukum.
6. **Penyedia dan lokasi VPS** — DEPLOY.md mengasumsikan VPS di Indonesia.
7. **Jendela maintenance dan masa beku SKD** — konstanta di `lib/pemeliharaan.ts`, mudah diubah.
8. Pendaftaran PSE dan pemeriksaan kewajiban Pejabat Pelindungan Data — di luar kode.
