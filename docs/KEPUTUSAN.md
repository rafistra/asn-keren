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

