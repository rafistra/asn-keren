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

- [ ] FR-AUT-001 — Daftar & Masuk dengan Google
- [ ] FR-AUT-002 — Daftar dengan Email
- [ ] FR-AUT-003 — Verifikasi Email
- [ ] FR-AUT-004 — Masuk dengan Email
- [ ] FR-AUT-005 — Lupa Kata Sandi
- [ ] FR-AUT-006 — Batas 2 Sesi Aktif
- [ ] FR-AUT-007 — Daftar Perangkat Aktif
- [ ] FR-AUT-008 — Pengaturan Akun
- [ ] FR-AUT-009 — Keluar
- [ ] FR-AUT-010 — Kelola Pengguna
- [ ] FR-AUT-011 — Nonaktifkan & Aktifkan Akun
- [ ] FR-AUT-012 — Proteksi Route per Peran
- [ ] FR-AUT-013 — Hak Subjek Data

## 2. KON — Manajemen Konten

- [ ] FR-KON-001 — Dasbor Admin
- [ ] FR-KON-002 — Impor Soal dari Excel
- [ ] FR-KON-003 — Bank Soal
- [ ] FR-KON-004 — Editor Soal & Status
- [ ] FR-KON-005 — Kelola Paket Tryout
- [ ] FR-KON-006 — Aturan CAT
- [ ] FR-KON-007 — Kelola Modul Belajar
- [ ] FR-KON-008 — Kelola Topik
- [ ] FR-KON-009 — Jadwal Pemeliharaan

## 3. TRY — Tryout CAT

- [ ] FR-TRY-001 — Daftar Tryout
- [ ] FR-TRY-002 — Petunjuk & Mulai Sesi
- [ ] FR-TRY-003 — Tampilan Soal & Menjawab
- [ ] FR-TRY-004 — Navigasi Nomor & Ragu-ragu
- [ ] FR-TRY-005 — Timer & Akhiri Tes
- [ ] FR-TRY-006 — Autosave & Lanjutkan Sesi
- [ ] FR-TRY-007 — Ulangi Tryout
- [ ] FR-TRY-008 — Penilaian

## 4. HSL — Hasil, Pembahasan & Ranking

- [ ] FR-HSL-001 — Halaman Hasil
- [ ] FR-HSL-002 — Pembahasan
- [ ] FR-HSL-003 — Contoh Pembahasan untuk GRT
- [ ] FR-HSL-004 — Ranking Tryout
- [ ] FR-HSL-005 — Riwayat
- [ ] FR-HSL-006 — Analisis Kelemahan

## 5. PKT — Paket & Aktivasi

- [ ] FR-PKT-001 — Halaman Paket
- [ ] FR-PKT-002 — Tautan Pembelian Lynk.id
- [ ] FR-PKT-003 — Penerimaan Webhook Lynk.id
- [ ] FR-PKT-004 — Klaim Nomor Transaksi
- [ ] FR-PKT-005 — Pengingat & Berakhirnya Masa Aktif
- [ ] FR-PKT-006 — Daftar Transaksi Admin
- [ ] FR-PKT-007 — Klaim Manual oleh Admin
- [ ] FR-PKT-008 — Pengaturan Paket

## 6. MDL — Modul Belajar

- [ ] FR-MDL-001 — Daftar Modul Belajar
- [ ] FR-MDL-002 — Materi Bab
- [ ] FR-MDL-003 — Tandai Selesai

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

## Catatan sesi

- 30-11-2026: PROGRES.md dibuat. Mulai dari Fondasi.
