# Progres Pembangunan ASN Keren

Dibuat dari CLAUDE.md §11. Status: `[ ]` belum, `[~]` sedang dikerjakan, `[x]` selesai (semua AC punya test lulus atau tercatat "diuji manual").

Mulai: 30-11-2026.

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
- [~] FR-PKT-005 — Pengingat & Berakhirnya Masa Aktif (logika & test selesai; penjadwalan 00.05 WITA di worker, modul Penutup)
- [x] FR-PKT-006 — Daftar Transaksi Admin
- [x] FR-PKT-007 — Klaim Manual oleh Admin
- [x] FR-PKT-008 — Pengaturan Paket

## 6. MDL — Modul Belajar

- [x] FR-MDL-001 — Daftar Modul Belajar
- [x] FR-MDL-002 — Materi Bab
- [x] FR-MDL-003 — Tandai Selesai

## 7. BRD — Beranda & Dasbor

- [ ] FR-BRD-001 — Beranda Publik
- [ ] FR-BRD-002 — Halaman Legal
- [ ] FR-BRD-003 — Dasbor Peserta
- [ ] FR-BRD-004 — Status Paket di Dasbor
- [ ] FR-BRD-005 — Header & Navigasi Global

## 8. INF — Info Rekrutmen

- [ ] FR-INF-001 — Daftar Info Rekrutmen
- [ ] FR-INF-002 — Detail Info Rekrutmen
- [ ] FR-INF-003 — Kelola Info Rekrutmen

## 9. FRM — Cek Formasi

- [ ] FR-FRM-001 — Pencarian Formasi
- [ ] FR-FRM-002 — Impor Formasi

## 10. Penutup

- [ ] Worker: tutup sesi kedaluwarsa (tiap menit)
- [ ] Worker: pengingat masa aktif 7 dan 1 hari
- [ ] Worker: percobaan ulang email (1, 5, 15 menit)
- [ ] Dockerfile, `docker-compose.yml`, Caddyfile
- [ ] `docs/DEPLOY.md` (VPS, backup harian retensi 14 hari, DNS email)
- [ ] Uji beban 500 sesi bersamaan (NFR-007)

## Diuji manual

(AC yang tidak bisa diotomasi beserta alasannya.)

- FR-AUT-001 — Alur OAuth Google (layar persetujuan, batal, gagal) butuh akun dan kredensial Google sungguhan, sehingga tidak bisa dijalankan di CI. Yang diuji otomatis: konfigurasi penautan akun (RB-AUT-001) dan copywriting pesan. Uji manual: masuk dengan Google untuk email baru, email yang sudah terdaftar lewat email + kata sandi, dan menekan "Batal" di layar Google.

- FR-TRY-006 — Peringatan bawaan browser saat menutup tab: dipicu lewat `beforeunload` dan terlihat di e2e (dialog diterima otomatis saat muat ulang), tetapi isi dialognya dikendalikan browser sehingga tidak bisa dicocokkan teksnya.
- FR-TRY-004 — Panel nomor sebagai drawer bawah di bawah 1024px: diperiksa manual lewat tangkapan layar 390px (tombol "Daftar Soal" membuka drawer).

- FR-AUT-013 — "Penghapusan selesai paling lambat 30 hari, termasuk dari cadangan (retensi 14 hari)": data utama dihapus seketika; salinan di cadangan hilang sendiri setelah 14 hari rotasi backup (lihat `docs/DEPLOY.md`). Ini prosedur operasional, bukan perilaku aplikasi.

## Catatan sesi

- 30-11-2026: PROGRES.md dibuat. Mulai dari Fondasi.
