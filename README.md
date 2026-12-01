# ASN Keren

Aplikasi web tryout SKD CPNS (TWK, TIU, TKP) dengan simulasi CAT, paket Gratis dan Premium (aktivasi lewat nomor transaksi Lynk.id), pembahasan, ranking, modul belajar, info rekrutmen, dan cek formasi.

Next.js 16 · React 19 · Tailwind CSS v4 · shadcn/ui (Base UI) · PostgreSQL 16 · Prisma 7 · Better Auth · Vitest · Playwright.

## Menjalankan di komputer lokal

Prasyarat: Node.js 24, pnpm 12 (`corepack enable`), Docker dengan plugin Compose.

```bash
# 1. PostgreSQL (port 5433) dan Mailpit (SMTP 1025, kotak masuk http://localhost:8025)
docker compose -f docker-compose.dev.yml up -d

# 2. Konfigurasi
cp .env.example .env
#    isi BETTER_AUTH_SECRET (openssl rand -hex 32) dan SEED_ADMIN_PASSWORD

# 3. Dependensi, skema, dan data awal
pnpm install
pnpm db:migrate
pnpm db:seed

# 4. Jalankan
pnpm dev        # http://localhost:3000
pnpm worker     # opsional: tutup sesi kedaluwarsa, kirim ulang email, pengingat masa aktif
```

`pnpm db:seed` membuat akun Admin dari `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`, Aturan CAT "SKD 2026", topik awal, dan pengaturan paket. Bank soal dan paket tryout masih kosong.

Untuk mencoba dengan data contoh (2 paket Gratis, 2 paket Premium, dan akun uji), jalankan juga:

```bash
pnpm exec tsx prisma/seed.test.ts
```

| Peran | Email | Kata sandi |
|---|---|---|
| Admin | `admin@uji.local` | `Rahasia123` |
| Peserta Gratis | `gratis@uji.local` | `Rahasia123` |
| Peserta Premium | `premium@uji.local` | `Rahasia123` |

Email verifikasi dan reset kata sandi bisa dibuka di Mailpit (http://localhost:8025). Masuk dengan Google butuh `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` dengan redirect URI `http://localhost:3000/api/auth/callback/google`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Server pengembangan Next.js |
| `pnpm worker` | Worker tugas terjadwal |
| `pnpm db:migrate` | `prisma migrate dev` (buat dan terapkan migrasi) |
| `pnpm db:deploy` | `prisma migrate deploy` (produksi) |
| `pnpm db:seed` | Seed Admin, Aturan CAT, topik awal, pengaturan paket |
| `pnpm test` | Vitest: unit + integrasi ke basis data uji |
| `pnpm test:e2e` | Playwright end-to-end |
| `pnpm check` | Typecheck + lint + Vitest. Wajib hijau sebelum commit |
| `pnpm build` | Build produksi |
| `pnpm impor-konten` | Impor batch soal dan bab modul dari `bahan/siap/` sebagai Draf (lihat `bahan/README.md`) |
| `pnpm svg-ke-png` | Ubah gambar SVG buatan AI menjadi PNG berlatar putih |
| `pnpm tunnel` | Buka dev server ke internet lewat Cloudflare Quick Tunnel (lihat `docs/PENGEMBANGAN.md` §5) |

## Dokumentasi

| Dokumen | Isi | Untuk |
|---|---|---|
| [`docs/CHECKLIST-RILIS.md`](docs/CHECKLIST-RILIS.md) | Hal yang harus beres sebelum aplikasi dibuka untuk umum | Pemilik produk |
| [`docs/PANDUAN-ADMIN.md`](docs/PANDUAN-ADMIN.md) | Cara mengisi soal, menyusun paket, mengklaim transaksi, dan tugas Admin lain | Admin, tim konten |
| [`bahan/README.md`](bahan/README.md) | Mengolah materi PDF dengan AI menjadi soal dan modul, lalu mengimpornya | Admin, tim konten |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | Pemasangan di VPS, pembaruan, rollback, backup, DNS email, pemecahan masalah | Pengelola server |
| [`docs/PENGEMBANGAN.md`](docs/PENGEMBANGAN.md) | Struktur kode, aturan domain, cara menjalankan test, konvensi | Developer |
| [`docs/PRD-asn-keren.md`](docs/PRD-asn-keren.md) | Kebutuhan produk: FR, aturan bisnis, copywriting final | Semua |
| [`docs/KEPUTUSAN.md`](docs/KEPUTUSAN.md) | Keputusan di luar PRD atau saat PRD ambigu, beserta alasannya | Developer, pemilik produk |
| [`docs/PROGRES.md`](docs/PROGRES.md) | Arsip progres pembangunan per FR | Arsip |
| [`docs/RISET.md`](docs/RISET.md) | Dasar riset aturan SKD dan regulasi | Arsip |
| [`docs/design-system/`](docs/design-system/) | Token warna, tipografi, jarak, aturan logo | Developer, desainer |
| [`CLAUDE.md`](CLAUDE.md) | Panduan untuk AI coding agent | Agent |
