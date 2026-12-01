# Panduan Pengembangan

Untuk developer yang melanjutkan kode ASN Keren. Cara menjalankan lokal ada di [`README.md`](../README.md). Stack, konvensi, dan aturan lengkap ada di [`CLAUDE.md`](../CLAUDE.md); dokumen ini merangkum yang paling sering dibutuhkan.

## 1. Peta kode

| Lokasi | Isi |
|---|---|
| `app/(publik)/` | Beranda, `/info`, `/formasi`, `/paket`, halaman legal, halaman masuk/daftar |
| `app/(peserta)/` | `/dasbor`, `/tryout`, `/hasil`, `/riwayat`, `/belajar`, `/akun`, `/paket/klaim` |
| `app/(ujian)/` | Layar CAT `/tryout/[id]/ujian` (tanpa header global) |
| `app/admin/` | Backoffice. Non-Admin mendapat 404 |
| `app/api/sesi/[id]/*` | API Layar CAT: `jawaban`, `posisi`, `status`, `akhiri`, `klaim-tab` |
| `app/api/webhooks/lynk/` | Webhook Lynk.id |
| `server/<modul>/layanan.ts` | Logika bisnis per modul (`aut`, `kon`, `try`, `hsl`, `pkt`, `mdl`, `brd`, `inf`, `frm`) |
| `server/<modul>/aksi.ts` | Server Actions: cek sesi dan peran, validasi Zod, lalu memanggil layanan |
| `server/tugas.ts` | Fungsi tugas terjadwal, dipanggil `scripts/worker.ts` |
| `lib/` | Fungsi murni dan infrastruktur: `akses`, `penilaian`, `ranking`, `waktu`, `lynk`, `sanitasi`, `email`, `db`, `auth` |
| `lib/rumus.ts` | Rumus LaTeX → MathML (KaTeX): validasi, pengisian MathML saat sanitasi, rumus `$…$` di teks opsi |
| `components/pola/` | Komponen state §2.4 PRD: kosong, memuat, error, konfirmasi, paginasi |
| `components/cat/` | Komponen Layar CAT |
| `content/` | Dokumen hukum (`legal/*.md`) dan FAQ |
| `bahan/`, `scripts/impor-konten.ts`, `server/kon/impor-konten.ts`, `lib/impor-konten.ts` | Alat internal impor bahan konten (Markdown + gambar) dan contoh batch `bahan/contoh/` yang juga dipakai test |
| `.claude/skills/olah-konten/` | Skill AI untuk mengolah materi PDF menjadi batch bahan |
| `prisma/` | Skema, migrasi, seed produksi (`seed.ts`, `seed-konten.ts`), seed uji (`seed.test.ts`, `data-uji.ts`) |

Alurnya selalu: halaman/komponen → `aksi.ts` (atau Route Handler) → `layanan.ts` → `lib/`. Komponen UI tidak berisi logika bisnis.

## 2. Aturan yang tidak boleh dilanggar

Ringkasan CLAUDE.md §8. Masing-masing punya test.

- **Akses** hanya lewat `bolehAkses()` di `lib/akses.ts`, dicek di server. Menyembunyikan tombol di UI tidak cukup.
- **Waktu ujian dari server.** `batasWaktu` ditetapkan saat sesi dibuat; jawaban setelahnya ditolak.
- **Penilaian hanya di `lib/penilaian.ts`**, disimpan sekali saat sesi ditutup, tidak pernah dihitung ulang.
- **Kunci jawaban dan bobot TKP** tidak pernah ada di payload Layar CAT, dan tidak dikirim ke Peserta Gratis kecuali soal Contoh Pembahasan.
- **Draf tidak bocor.** Setiap kueri publik/peserta memfilter `status = TAYANG`.
- **Klaim transaksi** berjalan dalam satu transaksi basis data dengan `FOR UPDATE`. Webhook tidak pernah mengaktifkan Premium.
- **Waktu** disimpan UTC, ditampilkan WITA (`lib/waktu.ts`). Premium berakhir 23.59 WITA.
- **Warna** hanya lewat token (`app/globals.css`). Palet bawaan Tailwind sudah dihapus, jadi kelas seperti `bg-blue-500` tidak akan berfungsi.
- **Copywriting** disalin persis dari AC di PRD.

Keputusan yang menafsirkan PRD dicatat di [`KEPUTUSAN.md`](KEPUTUSAN.md). Baca sebelum mengubah perilaku yang terasa "aneh"; kemungkinan ada alasannya di sana.

## 3. Basis data dan migrasi

- Pengembangan: `asnkeren` di `localhost:5433`. Test: `asnkeren_test` di container yang sama, dibuat otomatis oleh `scripts/db-init.sql` saat volume pertama kali dibuat.
- Ubah `prisma/schema.prisma`, lalu `pnpm db:migrate --name <nama>`. Client dihasilkan ke `lib/generated/prisma`.
- Jika `prisma migrate dev` meminta reset basis data, **hentikan** dan periksa dulu penyebabnya.
- Beberapa batasan ditulis sebagai SQL manual di migrasi karena tidak bisa dinyatakan di skema Prisma: partial unique index satu sesi `BERJALAN` per peserta, satu Aturan CAT aktif, satu Periode Formasi aktif, dan index pg_trgm kualifikasi formasi. Jangan dihapus saat membuat migrasi baru.
- Jika dev server memakai client lama setelah migrasi, hentikan lalu jalankan ulang `pnpm dev`.

## 4. Test

### Vitest (`pnpm test`)

- `tests/unit/`: fungsi murni (penilaian, ranking, masa aktif, signature Lynk, impor Excel, sanitasi, unggahan).
- `tests/integrasi/`: layanan terhadap PostgreSQL sungguhan, termasuk klaim bersamaan, satu sesi berjalan, batas 2 sesi login, dan penutupan sesi kedaluwarsa.
- `tests/global-setup.ts` menerapkan migrasi ke basis data uji sebelum test berjalan. Berkas dijalankan berurutan karena berbagi satu basis data.
- Basis data uji: `TEST_DATABASE_URL`, bawaan `postgresql://asnkeren:asnkeren@localhost:5433/asnkeren_test`. Container `docker-compose.dev.yml` harus menyala.

```bash
pnpm test                          # semua
pnpm exec vitest run tests/unit/penilaian.test.ts
pnpm exec vitest run -t "FR-PKT-004"   # berdasarkan nama test
pnpm exec vitest                   # mode watch
```

### Playwright (`pnpm test:e2e`)

- Sekali saja: `pnpm exec playwright install chromium`.
- Playwright menyalakan server sendiri di **port 3100** dengan folder build `.next-e2e` dan basis data uji, sehingga bisa berjalan bersamaan dengan `pnpm dev` di port 3000.
- `tests/e2e/global-setup.ts` mengosongkan basis data uji lalu menjalankan `prisma/seed.test.ts`. Jangan arahkan `TEST_DATABASE_URL` ke basis data yang datanya ingin disimpan.
- Email verifikasi dibaca dari Mailpit, jadi Mailpit harus menyala.
- Jejak test yang gagal tersimpan di `test-results/`; buka dengan `pnpm exec playwright show-trace <berkas>.zip`.

```bash
pnpm test:e2e
pnpm exec playwright test tests/e2e/cat.spec.ts
pnpm exec playwright test --headed      # lihat browser
```

### Penamaan

Nama test memuat kode FR/RB, mis. `it("FR-PKT-004: menolak nomor yang sudah diklaim", …)`. Dengan begitu `-t "FR-XXX-000"` menemukan semua test untuk satu FR.

## 5. Menguji webhook Lynk.id secara lokal

Signature = SHA-256 hex dari `amount + refId + message_id + LYNK_MERCHANT_KEY`. Struktur payload masih perkiraan (`tests/fixtures/lynk-webhook.json`, fungsi `parseLynkPayload()` di `lib/lynk.ts`). Kirim fixture ke server lokal dengan signature yang dihitung dari nilai di dalamnya, lalu periksa **Admin › Transaksi**. Setelah transaksi uji sungguhan, ganti fixture dan sesuaikan `parseLynkPayload()` (lihat [`CHECKLIST-RILIS.md`](CHECKLIST-RILIS.md)).

### Membuka dev server ke internet (`pnpm tunnel`)

`pnpm tunnel` menjalankan Cloudflare Quick Tunnel lewat Docker (tanpa akun Cloudflare) dan mencetak URL acak `https://<acak>.trycloudflare.com` yang meneruskan ke `localhost:3000`. Gunanya: mencoba di HP, memperlihatkan ke orang lain, atau menerima webhook Lynk.id uji di `<url>/api/webhooks/lynk`.

- Jalankan `pnpm dev` dulu. Agar bisa login lewat URL tunnel, isi `AUTH_TRUSTED_ORIGINS=https://*.trycloudflare.com` di `.env` lalu jalankan ulang `pnpm dev`. Jangan isi variabel ini di produksi.
- Tautan di email (verifikasi, reset) dan login Google tetap memakai `APP_URL` (`localhost`), jadi alur itu diuji dari komputer ini.
- URL berubah setiap kali tunnel dijalankan dan mati saat perintahnya dihentikan (Ctrl+C).
- Selama tunnel hidup, siapa pun yang tahu URL-nya bisa membuka aplikasi, termasuk login dengan akun uji (`admin@uji.local` / `Rahasia123`). Matikan tunnel setelah selesai.
- Skripnya memakai protokol HTTP/2 (TCP 443) karena QUIC (UDP 7844) sering diblokir jaringan.

## 6. Uji beban

`scripts/uji-beban.ts` mensimulasikan N peserta mengerjakan tryout bersamaan. Cara pakai dan hasil terakhir ada di [`DEPLOY.md` §10](DEPLOY.md#10-uji-beban-nfr-007).

## 7. Commit

Conventional Commits dalam Bahasa Indonesia, bentuk perintah, maksimal 72 karakter, badan mencantumkan kode FR/RB. Contoh: `fix: perbaiki timer yang berhenti saat tab ditutup`. Aturan lengkap di CLAUDE.md §15. Jalankan `pnpm check` sebelum commit, dan jangan pernah meng-commit `.env`, rahasia, atau `uploads/`.
