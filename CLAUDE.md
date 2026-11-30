# CLAUDE.md — ASN Keren

Panduan untuk AI coding agent yang membangun **ASN Keren**, aplikasi web tryout SKD CPNS (TWK, TIU, TKP) dengan simulasi CAT, paket gratis dan Premium, modul belajar, ranking, info rekrutmen, dan cek formasi.

Target: **seluruh aplikasi dibangun dalam satu kali kerja**, modul demi modul sesuai urutan di bawah, sampai semua FR di PRD terpenuhi dan teruji.

---

## 1. Sumber kebenaran

Urutan prioritas jika ada perbedaan:

1. **`docs/PRD-asn-keren.md`**: semua fitur, aturan akses, copywriting, dan acceptance criteria (AC). Kode FR (`FR-TRY-005`) dan aturan bisnis (`RB-PKT-001`) adalah acuan resmi.
2. **`docs/design-system/`** (`tokens.json`, `README.md`) dan **`public/brand/`**: warna, tipografi, jarak, logo.
3. **File ini**: stack, struktur, konvensi, urutan kerja.

Aturan memakai PRD:

- **Jangan menambah fitur yang tidak ada di PRD**, dan jangan membangun apa pun yang tercantum di §1.9 Di Luar Ruang Lingkup.
- **Copywriting di AC adalah teks final.** Salin persis, termasuk tanda baca: judul, label tombol, pesan error, pesan kosong.
- **Aturan akses hanya dari §1.4.** Jangan mendefinisikan ulang di modul.
- **Kalau PRD ambigu atau bertentangan**, pilih tafsiran paling sederhana yang tetap memenuhi AC, lanjutkan bekerja, lalu catat di `docs/KEPUTUSAN.md` (tanggal, FR terkait, keputusan, alasan). Jangan berhenti untuk bertanya kecuali keputusan itu tidak bisa dibatalkan.
- **Jangan mengubah `docs/PRD-asn-keren.md`.** Usulan perubahan PRD dicatat di `docs/KEPUTUSAN.md`.

## 2. Cara kerja dalam satu kali jalan

Pekerjaan ini panjang. Konteksmu bisa habis di tengah jalan, jadi progres harus selalu tersimpan di repo.

1. **Di awal sesi**, baca `docs/PROGRES.md`. Jika belum ada, buat dari daftar modul di §11 dengan semua FR berstatus `[ ]`. Lanjutkan dari FR pertama yang belum selesai.
2. **Per modul**, kerjakan berurutan:
   1. Baca bab modulnya di PRD sampai habis, termasuk Aturan Bisnis dan Ketergantungan.
   2. Tambahkan model data dan migrasinya (§7).
   3. Tulis logika server (Server Actions/Route Handlers) dan test dari AC (§9).
   4. Bangun UI dari blok wireframe. Halaman yang punya mockup harus mengikuti mockup itu (§6).
   5. Jalankan `pnpm check` (§4) sampai hijau.
   6. Tandai FR selesai di `docs/PROGRES.md`, lalu commit sesuai §15, mis. `feat: layar CAT dengan timer server`.
3. **Satu FR dianggap selesai** jika setiap bullet AC-nya punya test yang lulus, atau tercatat di `docs/PROGRES.md` sebagai "diuji manual" beserta alasan kenapa tidak bisa diotomasi.
4. **Jangan melompati modul** untuk mengerjakan bagian yang lebih menarik. Urutan di §11 mengikuti ketergantungan.
5. **Di akhir**, jalankan seluruh test, isi Lampiran E PRD sebagai checklist di `docs/PROGRES.md`, lalu tulis ringkasan di bagian bawahnya: apa yang selesai, apa yang tertunda, dan hal-hal dari §12 yang masih menunggu.

## 3. Stack (tetap, jangan diganti)

| Aspek | Pilihan |
|---|---|
| Bahasa | TypeScript strict |
| Framework | Next.js 16, App Router, React 19. Penjaga route di `proxy.ts` (nama baru `middleware.ts` di Next.js 16) |
| UI | shadcn/ui dengan primitif Base UI, Tailwind CSS v4 (konfigurasi lewat CSS, tanpa `tailwind.config.js`) |
| Ikon | Set bawaan shadcn/ui (lucide), garis 1,5px |
| Basis data | PostgreSQL 16+ |
| ORM | Prisma versi stabil terbaru dengan driver adapter `@prisma/adapter-pg` (wajib sejak Prisma 7) dan `prisma.config.ts` |
| Autentikasi | Better Auth: email + kata sandi, verifikasi email, Google OAuth, sesi tersimpan di basis data (Prisma adapter) |
| Validasi | Zod, dipakai bersama di server dan form |
| Form | React Hook Form + Zod resolver |
| Rich text (admin) | Tiptap. Keluaran HTML disanitasi di server sebelum disimpan dan sebelum dirender |
| Impor/ekspor Excel | ExcelJS |
| Email | Nodemailer ke SMTP hosting domain. Di lingkungan pengembangan dan test memakai Mailpit (container di `docker-compose.dev.yml`, SMTP `localhost:1025`, kotak masuk di `http://localhost:8025`), sehingga verifikasi email dan reset kata sandi bisa diuji tanpa domain |
| Tugas terjadwal | Proses worker terpisah (`scripts/worker.ts`) dengan node-cron, berjalan sebagai service Docker sendiri |
| Test | Vitest (unit dan integrasi dengan basis data uji), Playwright (end-to-end) |
| Paket | pnpm |
| Deploy | Docker Compose di VPS: `app`, `worker`, `db`, dan reverse proxy Caddy (HTTPS otomatis) |

Jika sebuah library tidak bisa dipakai sesuai versi di atas, pilih alternatif terdekat dan catat di `docs/KEPUTUSAN.md`.

## 4. Perintah

Siapkan script ini di `package.json`:

```bash
pnpm dev            # Next.js dev server
pnpm worker         # worker tugas terjadwal (lokal)
pnpm db:migrate     # prisma migrate dev
pnpm db:seed        # seed: akun Admin, Aturan CAT awal, topik awal, pengaturan paket
pnpm test           # vitest run
pnpm test:e2e       # playwright test
pnpm check          # typecheck + lint + vitest. Wajib hijau sebelum commit
```

Jika `prisma migrate dev` meminta reset basis data, berhenti dan tanyakan dulu.

## 5. Struktur folder

```
app/
  (publik)/            # /, /info, /formasi, /paket, legal, auth pages
  (peserta)/           # /dasbor, /tryout, /hasil, /riwayat, /belajar, /akun, /paket/klaim
  (ujian)/             # /tryout/[id]/ujian (layout tanpa header global)
  admin/               # backoffice, layout sidebar
  api/webhooks/lynk/   # POST webhook Lynk.id
components/
  ui/                  # komponen shadcn/ui (hasil CLI, boleh diedit)
  brand/               # Logo, Wordmark
  cat/                 # komponen Layar CAT
lib/
  auth.ts  db.ts  akses.ts  penilaian.ts  ranking.ts  lynk.ts  email.ts  sanitasi.ts
server/                # Server Actions per modul: aut/ try/ hsl/ mdl/ pkt/ kon/ inf/ frm/
prisma/                # schema.prisma, migrations/, seed.ts
content/legal/         # syarat-ketentuan.md, kebijakan-privasi.md (draf final, jangan ditulis ulang)
content/faq.md         # sumber teks FAQ Beranda
scripts/worker.ts
tests/unit/  tests/e2e/  tests/fixtures/
docs/                  # PRD, design-system/, PROGRES.md, KEPUTUSAN.md
public/brand/          # SVG logo
```

## 6. Desain dan UI

- **Token.** Seluruh token di `docs/design-system/tokens.json` (§2.2 PRD) ditulis sebagai CSS variable di `app/globals.css`, dengan nama persis (`--color-primary`, `--space-4`, `--radius-md`). Nilai tema gelap ditaruh di selector `.dark`. Lalu petakan token ke variabel tema shadcn/ui (`--primary` → `var(--color-primary)`, dst.) supaya komponen shadcn otomatis mengikuti.
- **Tidak ada kode hex, rgb, atau angka warna di komponen.** Selalu lewat token atau kelas Tailwind yang dipetakan ke token.
- **Mode gelap.** Default mengikuti `prefers-color-scheme`. Toggle di header punya tiga pilihan (Terang, Gelap, Ikuti Sistem). Pilihan disimpan di akun untuk peserta yang login, dan di `localStorage` untuk Pengunjung. Hindari kilatan tema yang salah saat halaman dimuat.
- **Huruf.**
  - Inter (`--font-sans`) untuk antarmuka.
  - Plus Jakarta Sans (`--font-display`) hanya untuk wordmark dan judul pemasaran.
  - JetBrains Mono (`--font-mono`) untuk timer dan nomor transaksi.
  - Semuanya dimuat lewat `next/font/google`.
- **Logo.** Komponen `components/brand/Logo.tsx` merender mark dari `public/brand/` dan wordmark "ASN Keren" sebagai teks. Di header: mark 32px dan wordmark 21px. Patuhi aturan di README design system (ukuran minimum, area aman, larangan).
- **Mockup** ada di `docs/mockup/*.dc.html` untuk Beranda, Dasbor, Layar CAT (terang dan gelap), Hasil, Pembahasan (Peserta Gratis), Klaim Paket, dan logo. File-file itu adalah HTML dengan gaya inline. Baca sebagai acuan tata letak, hierarki, dan jarak. Jangan menyalin markup atau kode hex-nya: terjemahkan ke komponen dan token. Layar lain dibangun dari blok wireframe PRD dengan pola yang sama.
- **Status nomor soal di Layar CAT** harus dibedakan dengan bentuk, tidak hanya warna:
  - aktif: `--color-primary` dan ring;
  - terjawab: `--color-success`;
  - ragu-ragu: `--color-warning` dan segitiga di sudut kanan atas;
  - belum dijawab: hanya garis `--color-text-muted`.

  Angka di atas warna status memakai `--color-on-signal`.
- **Pola state** (kosong, memuat, error, konfirmasi destruktif, toast, paginasi 20 item) mengikuti §2.4 PRD. Buat komponennya sekali di `components/` lalu pakai ulang.
- **Aksesibilitas.** Elemen interaktif harus `<button>`, `<a>`, atau `<input>` sungguhan. Target sentuh minimal 44px. Layar CAT harus bisa dikendalikan keyboard (A–E, ←/→, R). Kontras minimal 4,5:1.
- **Responsif.** Lebar 360–1920px. Panel nomor soal berada di kanan pada lebar ≥ 1024px, dan menjadi drawer bawah di layar yang lebih sempit.

## 7. Model data (ringkas)

Nama model dan kolom boleh disesuaikan konvensi Prisma, tapi relasi dan batasannya wajib ada.

- **User**: nama, email unik, emailVerified, role (`PESERTA` atau `ADMIN`), status (`AKTIF` atau `NONAKTIF`), `premiumSampai` (nullable), preferensiTema. Ditambah tabel Session, Account, dan Verification milik Better Auth. Session punya `userAgent` dan `lastActiveAt`.
- **Topik** (subtes `TWK`/`TIU`/`TKP`, nama). Unik per subtes.
- **Soal**:
  - Kolom: subtes, topik, teks (HTML yang sudah disanitasi), pembahasan, status (`DRAF` atau `TAYANG`).
  - Setiap soal punya tepat 5 **OpsiSoal** (label A–E, teks, gambar nullable).
  - TWK/TIU: tepat satu opsi `isKunci`.
  - TKP: bobot 1–5, setiap bobot dipakai tepat sekali.
- **AturanCat (versi)**:
  - Kolom: nama, dasar ketentuan, jumlah soal per subtes, durasi (menit), nilai benar/salah, passing grade per subtes, `aktif`.
  - Versi yang sudah dipakai paket bersifat **immutable** (RB-KON-004).
- **PaketTryout**: nama, jenis (`GRATIS` atau `PREMIUM`), aturanCatId, status, urutan.
- **PaketSoal**: paketId, soalId, urutan, contohPembahasan. Unik (paketId, soalId).
- **SesiTryout**:
  - Kolom: userId, paketId, percobaanKe, mulaiAt, **batasWaktu** (ditetapkan server), ditutupAt, status (`BERJALAN` atau `SELESAI`), soalTerakhir.
  - Hasil disimpan permanen: skor TWK, TIU, TKP, dan total; memenuhiPg; benar, salah, dan kosong per subtes; durasiDetik.
  - Wajib ada partial unique index: **maksimal satu sesi `BERJALAN` per user** (RB-TRY-001).
- **Jawaban**: sesiId, soalId, opsiLabel (nullable), ragu, updatedAt. Unik (sesiId, soalId).
- **BabModul**: subtes, topik, judul, slug unik, ringkasan, isi, estimasiMenit, status, urutan.
- **ProgresBab**: userId, babId, selesaiAt.
- **InfoRekrutmen**: judul, slug unik, kategori, ringkasan, isi, sumberUrl, tanggalAcara, sampul, status, terbitAt.
- **PeriodeFormasi** (nama, sumberUrl, aktif) dan **Formasi** (periodeId, instansi, jabatan, jenjang, kualifikasi, provinsi, lokasi, jenisFormasi, jumlah). Pencarian formasi memakai index pg_trgm pada kolom kualifikasi.
- **TransaksiLynk**: refId unik, messageId unik, nominal, payload (JSON mentah), diterimaAt, status (`BELUM_DIKLAIM` atau `DIKLAIM`), diklaimOlehId, diklaimAt.
- **PengaturanPaket** (singleton): harga, urlProdukLynk.
- **PercobaanKlaim**: userId, waktu, berhasil. Dipakai untuk batas 5 percobaan gagal per jam.
- **AuditLog**: adminId, aksi, entitas, entitasId, data (JSON), waktu.

## 8. Aturan domain yang tidak boleh dilanggar

Masing-masing wajib punya test.

1. **Waktu ujian ditentukan server.** `batasWaktu = mulaiAt + durasi` ditetapkan saat sesi dibuat. Klien hanya menampilkan hitung mundur dari `batasWaktu`. Sesi yang melewati batas ditutup oleh worker (tiap menit) dan juga saat sesi diakses. Jawaban yang dikirim setelah `batasWaktu` ditolak (FR-TRY-005, NFR-002).
2. **Penilaian hanya di server** (`lib/penilaian.ts`), dari versi Aturan CAT milik paket. Skor disimpan sekali saat sesi ditutup dan **tidak pernah dihitung ulang** (FR-TRY-008, RB-KON-003).
3. **Ranking** (`lib/ranking.ts`):
   - Hanya percobaan pertama yang sudah ditutup.
   - Urutan: total menurun, lalu TKP, lalu TIU, lalu TWK, lalu `ditutupAt` paling awal.
   - Nama ditampilkan sebagai nama depan dan inisial (FR-HSL-004, RB-HSL-001/002).
4. **Akses konten** dicek di server dengan satu fungsi, `lib/akses.ts` (`bolehAkses(user, level)`), sesuai §1.4. Jangan hanya menyembunyikan di UI.
   - Premium aktif jika `premiumSampai >= sekarang`.
   - Kunci jawaban dan pembahasan tidak boleh terkirim ke klien Peserta Gratis, kecuali soal Contoh Pembahasan.
   - Status benar/salah boleh terkirim ke Peserta Gratis.
5. **Data soal di Layar CAT** dikirim tanpa kunci dan tanpa bobot TKP. Kunci tidak boleh ada di payload klien selama sesi berjalan.
6. **Batas 2 sesi login** untuk semua peserta. Saat login, jika sudah ada 2 sesi, hapus sesi dengan `lastActiveAt` paling lama. Admin tidak dibatasi (FR-AUT-006).
7. **Klaim nomor transaksi** dijalankan dalam satu transaksi basis data dengan penguncian baris. Satu refId hanya bisa diklaim sekali. Setiap klaim menambah tepat 12 bulan: dari sekarang jika belum Premium, atau dari `premiumSampai` jika masih Premium. Webhook tidak pernah mengaktifkan Premium secara langsung (RB-PKT-001..003).
8. **Draf tidak pernah bocor.** Semua query untuk peserta dan publik memfilter `status = TAYANG` (RB-KON-001).
9. **Paket Tayang tidak bisa diubah komposisinya.** Perubahan dilakukan lewat "Duplikat Paket" (FR-KON-005).
10. **Waktu** disimpan dalam UTC dan ditampilkan dalam WITA (`Asia/Makassar`). Masa aktif berakhir pukul 23.59 WITA pada tanggal berakhirnya.

## 9. Pengujian

- **Setiap bullet AC punya test.** Beri nama test dengan kode FR-nya, mis. `it('FR-PKT-004: menolak nomor yang sudah diklaim', …)`.
- **Unit test wajib** untuk:
  - penilaian (termasuk TKP, jawaban kosong, dan passing grade per subtes);
  - ranking dan pemecah nilai sama;
  - perhitungan masa aktif;
  - verifikasi signature Lynk;
  - validasi impor Excel;
  - sanitasi HTML.
- **Test integrasi** memakai PostgreSQL uji (container Docker), bukan mock, untuk: klaim bersamaan pada refId yang sama, batas satu sesi berjalan, batas 2 sesi login, dan penutupan sesi kedaluwarsa.
- **Playwright** untuk alur inti:
  1. daftar → verifikasi email → tryout gratis → hasil → pembahasan terkunci;
  2. klaim nomor transaksi → Premium aktif → pembahasan lengkap terbuka;
  3. Admin mengimpor soal → menayangkan soal → menyusun paket → paket tampil di `/tryout`;
  4. Layar CAT: autosave, muat ulang halaman, dan waktu habis.
- **Data uji** berupa seed terpisah (`prisma/seed.test.ts`): 2 paket gratis dan 2 paket premium dengan soal contoh buatan sendiri, tidak disalin dari sumber berhak cipta.

## 10. Keamanan dan integrasi

- **Webhook Lynk.id** di `POST /api/webhooks/lynk`:
  - Verifikasi header `X-Lynk-Signature`, yaitu SHA-256 hex dari `amount + refId + message_id + LYNK_MERCHANT_KEY`. Bandingkan dengan constant-time compare (`crypto.timingSafeEqual`). Jika tidak cocok, balas 401 dan catat ke log.
  - Idempoten berdasarkan `message_id`. Payload mentah disimpan. Balas 200 dalam ≤ 3 detik.
  - **Struktur payload belum dipastikan** (Lampiran F no. 1). Letakkan semua pemetaan field di satu fungsi, `parseLynkPayload()` di `lib/lynk.ts`, dengan fixture `tests/fixtures/lynk-webhook.json` bertanda `"_catatan": "perkiraan, ganti dengan payload transaksi uji"`. Tulis TODO yang jelas di sana.
- **Google OAuth**: email Google yang sudah terdaftar lewat email + kata sandi ditautkan ke akun yang sama (RB-AUT-001).
- **Email**: gagal kirim dicoba ulang 3 kali (jeda 1, 5, dan 15 menit) lewat worker, lalu dicatat. Domain pengirim membutuhkan SPF, DKIM, dan DMARC. Ini konfigurasi DNS, cukup dicatat di `docs/DEPLOY.md`.
- **Batas percobaan**:
  - login: 5 kali gagal per 15 menit per email;
  - klaim: 5 kali gagal per jam per akun;
  - kirim ulang email verifikasi: 5 kali per jam.
- **Unggahan** gambar: hanya JPG, PNG, dan WebP, maksimal 1 MB, nama file diganti acak, disimpan di `UPLOAD_DIR`, dan dilayani lewat `/uploads`.
- **Semua Server Action dan Route Handler** memeriksa sesi dan peran di dalam fungsinya sendiri. `proxy.ts` hanya mengarahkan, bukan batas keamanan. Route `/admin/*` untuk non-Admin mengembalikan 404.
- **Audit log** untuk setiap aksi Admin yang mengubah data.

## 11. Urutan pembangunan

Kerjakan berurutan. Centang di `docs/PROGRES.md`.

0. **Fondasi**: proyek Next.js, Tailwind v4 + token, shadcn/ui, Prisma + Postgres via Docker Compose, Better Auth, layout publik/peserta/ujian/admin, komponen pola state §2.4, Logo, toggle tema, `pnpm check`.
1. **AUT** — Autentikasi & Akun (Bab 3)
2. **KON** — Manajemen Konten (Bab 9): Aturan CAT, topik, bank soal, impor Excel, editor, paket tryout, modul belajar. Seed Aturan CAT dan topik awal.
3. **TRY** — Tryout CAT (Bab 5)
4. **HSL** — Hasil, Pembahasan & Ranking (Bab 6)
5. **PKT** — Paket & Aktivasi (Bab 8). Klaim manual Admin harus berfungsi meskipun payload Lynk belum dipastikan.
6. **MDL** — Modul Belajar (Bab 7)
7. **BRD** — Beranda & Dasbor (Bab 4), termasuk header global dan halaman legal
8. **INF** — Info Rekrutmen (Bab 10)
9. **FRM** — Cek Formasi (Bab 11, prioritas Sedang)
10. **Penutup**: worker (tutup sesi kedaluwarsa, pengingat masa aktif 7 dan 1 hari, percobaan ulang email), Dockerfile, `docker-compose.yml`, Caddyfile, `docs/DEPLOY.md` (langkah di VPS, backup harian dengan retensi 14 hari, DNS email), serta uji beban sederhana untuk 500 sesi bersamaan (NFR-007) dengan k6 atau autocannon.

## 12. Hal yang belum final (PRD Lampiran F)

Jangan menunggu. Bangun dengan asumsi PRD dan buat semuanya mudah diganti.

| Hal | Cara menangani sekarang |
|---|---|
| Payload webhook Lynk.id | Lihat §10. Satu fungsi pemetaan plus fixture perkiraan |
| Domain resmi | Semua URL dan alamat email dari env (`APP_URL`, `EMAIL_FROM`, `EMAIL_BANTUAN`). Jangan hardcode domain |
| Nilai Aturan CAT | Final untuk kebutuhan umum (KepmenPANRB 674/2026). Seed versi "SKD 2026" dari FR-KON-006. Formasi khusus di luar cakupan (§1.9 PRD) |
| Syarat & Ketentuan, Kebijakan Privasi | Draf sudah ada di `content/legal/*.md`. Render apa adanya. Placeholder `[...]` diisi dari env bila ada (`EMAIL_BANTUAN`, `EMAIL_PRIVASI`, `APP_URL`), sisanya biarkan tampil. Jangan menulis ulang isinya |
| Isi FAQ | `content/faq.md` berisi 6 pertanyaan final. Ubah menjadi `content/faq.ts` (array `{tanya, jawab}`) tanpa mengubah teks |
| Jendela maintenance | Dibangun sebagai FR-KON-009 (modul KON). Masa beku SKD dan jam di NFR-004 menjadi konstanta di `lib/pemeliharaan.ts` |
| Rilis kilat sebelum SKD | Belum diputuskan (Lampiran F no. 3). Ikuti urutan §11 sampai ada keputusan |

Dasar riset semua butir di atas ada di `docs/RISET.md`.

## 13. Variabel lingkungan (`.env.example`)

```
DATABASE_URL=
APP_URL=
APP_TIMEZONE=Asia/Makassar
BETTER_AUTH_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=
EMAIL_BANTUAN=
EMAIL_PRIVASI=
LYNK_MERCHANT_KEY=
UPLOAD_DIR=./uploads
SEED_ADMIN_EMAIL=
SEED_ADMIN_PASSWORD=
```

Untuk pengembangan lokal, `.env` cukup diisi `APP_URL=http://localhost:3000`, SMTP Mailpit, `LYNK_MERCHANT_KEY` bernilai uji apa saja, dan kredensial Google OAuth dengan redirect URI `http://localhost:3000/api/auth/callback/google`. Domain resmi baru dibutuhkan saat deploy.

Jangan pernah meng-commit `.env`. Rahasia hanya dibaca dari environment.

## 14. Gaya kode

- Nama domain dalam Bahasa Indonesia mengikuti PRD (`sesiTryout`, `aturanCat`, `paketSoal`). Istilah teknis tetap Bahasa Inggris (`handler`, `schema`, `props`).
- Server Components secara default. `"use client"` hanya untuk komponen yang interaktif.
- Satu Server Action per aksi pengguna, dengan input divalidasi Zod. Error dikembalikan sebagai pesan copywriting PRD, bukan pesan teknis.
- Jangan ada logika bisnis di komponen UI. Semuanya ada di `lib/` atau `server/`.
- Komentar hanya untuk alasan yang tidak terlihat dari kode, dan rujuk kode FR/RB bila relevan.

## 15. Commit

Pesan commit memakai format Conventional Commits:

```
<tipe>: <ringkasan>

<badan, opsional>
```

**Tipe yang dipakai:**

| Tipe | Untuk |
|---|---|
| `feat` | Fitur atau perilaku baru yang terlihat pengguna |
| `fix` | Perbaikan bug |
| `refactor` | Perubahan kode tanpa mengubah perilaku |
| `test` | Menambah atau memperbaiki test saja |
| `docs` | Dokumentasi (`docs/`, README, CLAUDE.md) |
| `style` | Format kode tanpa perubahan logika |
| `perf` | Peningkatan performa |
| `build` | Dependensi, Docker, konfigurasi build |
| `ci` | Pipeline CI |
| `chore` | Pekerjaan rutin lain (seed, script, konfigurasi) |
| `revert` | Membatalkan commit sebelumnya |

**Aturan:**

- **Ringkasan:**
  - Bahasa Indonesia, huruf kecil di awal, bentuk perintah ("tambah", "perbaiki", bukan "menambahkan").
  - Maksimal 72 karakter, tanpa titik di akhir.
  - Contoh: `feat: tambah klaim nomor transaksi Lynk`, `fix: perbaiki timer yang berhenti saat tab ditutup`.
- **Badan** (dipisah satu baris kosong) menjelaskan *apa* dan *kenapa* bila tidak jelas dari ringkasan, dan **mencantumkan kode FR/RB yang dipenuhi**, mis. `Memenuhi FR-PKT-004, RB-PKT-001.`
- **Perubahan yang merusak kompatibilitas** (migrasi yang menghapus data, perubahan kontrak webhook) ditandai `!` setelah tipe (`feat!: …`) dan dijelaskan di badan dengan baris `BREAKING CHANGE: …`.
- **Satu commit, satu perubahan logis.** Jangan menggabungkan fitur baru dengan refactor yang tidak terkait.
- **Tanpa atribusi apa pun:** tidak ada trailer `Co-Authored-By`, tidak ada baris "Generated with Claude Code", tidak ada tautan sesi, tidak ada emoji. Hal yang sama berlaku untuk deskripsi pull request. Pengaturan `attribution` di `.claude/settings.json` sudah menonaktifkannya; jangan tambahkan secara manual.
- Jangan pernah meng-commit `.env`, rahasia, atau folder `uploads/`.
