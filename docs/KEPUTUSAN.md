# Catatan Keputusan

Keputusan yang diambil di luar PRD atau saat PRD ambigu. Format: tanggal · FR/RB terkait · keputusan · alasan.

## Keputusan awal (30-11-2026, pemilik produk)

- §2.1 · Library komponen shadcn/ui, ORM Prisma, VPS 2 vCPU / 4 GB untuk target 500 peserta bersamaan, SMTP dari hosting domain (dengan SPF, DKIM, DMARC).
- §2.1 · Autentikasi memakai Better Auth (dipilih saat menyusun CLAUDE.md; tim Auth.js bergabung ke Better Auth dan merekomendasikannya untuk proyek baru).
- FR-HSL-003 · Peserta Gratis melihat status benar/salah, tanpa kunci dan pembahasan kecuali Contoh Pembahasan.
- FR-HSL-004 · Pemecah nilai sama: TKP → TIU → TWK → waktu selesai paling awal.
- FR-AUT-006 · Batas 2 sesi aktif berlaku untuk semua peserta.
- FR-KON-008 · Topik awal memakai daftar usulan PRD.
- §2.2 · Palet warna final. Nama ASN Keren sudah dicek di PDKI, domain, dan media sosial.

## Hasil riset (30-11-2026)

- FR-KON-006 · Nilai Aturan CAT kebutuhan umum dikonfirmasi sesuai KepmenPANRB 674/2026. Lihat `docs/RISET.md` §1.
- FR-AUT-013, FR-KON-009 · Ditambahkan karena UU PDP / PP 33/2026 (hak subjek data 3 × 24 jam) dan kebutuhan jendela maintenance.
- FR-BRD-001, FR-BRD-002 · FAQ dan draf dokumen hukum ditulis di `content/`. Dokumen hukum masih perlu ditinjau konsultan.

## Keputusan selama implementasi


- 30-11-2026 · Fondasi · Versi terpasang: Next.js 16.4.6, React 19.3, Tailwind 4.3, Prisma 7.10.1 (CLI dikunci ke versi stabil; `pnpm add prisma` sempat memilih 8.0.0-rc), Better Auth 1.7, pnpm 12. · Sesuai stack CLAUDE.md §3.
- 30-11-2026 · Fondasi · `cacheComponents` dimatikan di `next.config.ts`. · Hampir semua halaman bergantung pada sesi pengguna; Cache Components mewajibkan Suspense di sekitar setiap akses data dinamis dan menambah kerumitan tanpa manfaat berarti untuk aplikasi ini.
- 30-11-2026 · Fondasi · Palet warna bawaan Tailwind dihapus (`--color-*: initial`); hanya warna token yang tersedia sebagai kelas. Gaya teks token dibuat sebagai utilitas `type-h1`, `type-body`, dst. (CSS variable `--text-h1` dst. tetap ada dengan nama persis). · Menegakkan aturan "tanpa angka warna di komponen", dan menghindari bentrok penggabungan kelas `text-*` (ukuran vs warna) di `cn()`.
- 30-11-2026 · Fondasi · Kelas hover `bg-accent` bawaan komponen shadcn diganti `bg-muted`. · Token `--color-accent` ASN Keren adalah ungu Premium, bukan warna hover netral seperti di shadcn.
- 30-11-2026 · Fondasi · Tinggi tombol dan input bawaan dinaikkan ke 44px. · Target sentuh minimal 44px (CLAUDE.md §6).
- 30-11-2026 · Fondasi · Templat email memakai kode hex inline. · Klien email tidak mendukung CSS variable; nilainya disalin dari token tema terang.
- 30-11-2026 · Fondasi · PostgreSQL pengembangan memakai port 5433 dan basis data uji `asnkeren_test` di container yang sama. · Port 5432 dipakai proyek lain di mesin pengembang.
- 30-11-2026 · CLAUDE.md §7 · Tabel `PercobaanKlaim` dibuat generik sebagai `Percobaan` (jenis `MASUK`, `KLAIM`, `KIRIM_VERIFIKASI`). · Tiga batas percobaan di §10 punya bentuk data yang sama.
- 30-11-2026 · FR-AUT-003 · Token verifikasi Better Auth berupa JWT yang bisa dipakai ulang. Hash token disimpan di tabel `verification` saat email dikirim dan dihapus saat dipakai (hook `/verify-email`), sehingga tautan hanya berlaku sekali. · Memenuhi AC "hanya bisa dipakai sekali" tanpa menulis ulang alur verifikasi.
- 30-11-2026 · FR-AUT-006 · Token sesi yang diakhiri sistem dicatat (hash) di `SesiBerakhir`, agar perangkat itu diarahkan ke `/masuk` dengan pesan "Anda keluar karena akun ini masuk di perangkat lain." · Membedakan sesi yang ditendang dari sesi yang kedaluwarsa biasa.
