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
- 30-11-2026 · FR-KON-004 · Subtes soal tidak bisa diubah jika soal sudah masuk paket mana pun. · Mengubah subtes akan merusak komposisi paket yang dihitung per subtes.
- 30-11-2026 · FR-KON-004 · Soal yang sudah ada di paket Tayang juga tidak bisa dihapus (selain yang pernah dipakai sesi). · Menghapusnya membuat paket Tayang tidak lagi lengkap.
- 30-11-2026 · FR-KON-005 · Paket Tayang tetap bisa diganti namanya; jenis, versi Aturan CAT, dan komposisi soal terkunci. Paket Draf tanpa sesi bisa dihapus lewat layanan (tidak ada tombol di UI karena PRD tidak memintanya). · Nama tidak memengaruhi penilaian maupun akses.
- 30-11-2026 · FR-KON-005 · Urutan soal paket selalu TWK → TIU → TKP; drag & drop mengubah urutan di dalam subtes saja. · Sesuai FR-TRY-003 dan wireframe.
- 30-11-2026 · FR-KON-009 · Input "Mulai" memakai `datetime-local` yang ditafsirkan sebagai WITA (UTC+8), terlepas dari zona waktu perangkat Admin. · Semua waktu tampilan memakai WITA (CLAUDE.md §8 no. 10).
- 30-11-2026 · FR-KON-001 · "Total Pengguna" dan konversi hanya menghitung akun peserta (bukan Admin, bukan akun yang dihapus). · Konversi mengukur perilaku peserta.
- 30-11-2026 · CLAUDE.md §7 · Model `SesiTryout`, `Jawaban`, dan `ProgresBab` ditambahkan pada migrasi modul KON. · Aturan hapus soal (FR-KON-004) dan jumlah sesi paket (FR-KON-005) membutuhkannya.
- 30-11-2026 · FR-TRY-004 · Ringkasan "Terjawab N · Ragu-ragu N · Belum N": soal ragu-ragu yang sudah dijawab dihitung di Terjawab dan juga di Ragu-ragu; Belum = soal tanpa jawaban. · AC menyatakan soal ragu yang dijawab "tetap dihitung terjawab"; mockup juga menjumlahkan lebih dari total soal.
- 30-11-2026 · FR-TRY-006 · Tab yang membuka Layar CAT mengklaim sesi lewat `POST /api/sesi/{id}/klaim-tab` saat komponen dipasang (bukan saat render server), dan memberi tahu tab lain di browser yang sama lewat BroadcastChannel. Tab lama menerima 409 saat menyimpan atau saat denyut status 15 detik, lalu menampilkan "Tryout ini dibuka di tab lain.". · Render server bisa terjadi lebih dari sekali (prefetch), sehingga klaim saat render membuat tab sendiri dianggap tab lain.
- 30-11-2026 · FR-TRY-006 · Posisi soal terakhir juga disimpan di `localStorage` dan dipakai saat memuat ulang di perangkat yang sama; server tetap menyimpannya untuk perangkat lain. · Permintaan posisi bisa belum terkirim saat halaman dimuat ulang.
- 30-11-2026 · FR-TRY-005 · Sesi yang ditutup karena waktu habis mencatat `ditutupAt = batasWaktu` (bukan saat worker berjalan), sehingga durasi dan pemecah nilai sama ranking adil. · RB-TRY-002.
- 30-11-2026 · FR-TRY-003 · Opsi jawaban berupa teks polos (bukan rich text) dengan gambar opsional; teks soal dan pembahasan berupa rich text. · Sesuai field FR-KON-004 ("Opsi A–E (teks wajib, gambar opsional)").
- 30-11-2026 · CLAUDE.md §6 · Checkbox shadcn (Base UI) diganti checkbox native bergaya token (`components/pola/KotakCentang.tsx`). · Checkbox Base UI berupa `<span role="checkbox">` sehingga `<label htmlFor>` tidak terhubung; checkbox native memenuhi aksesibilitas tanpa trik.
- 30-11-2026 · FR-HSL-006 · Tiga topik terlemah dipilih setelah nilai dinormalisasi ke 0–1 (persentase benar ÷ 100 untuk TWK/TIU, (rata-rata bobot − 1) ÷ 4 untuk TKP), karena skala keduanya berbeda. Tautan "Pelajari" menuju bab Tayang pertama dengan topik yang sama; jika belum ada bab, tautan tidak ditampilkan. · PRD tidak menentukan cara membandingkan dua skala.
- 30-11-2026 · FR-HSL-005 · Garis ambang di grafik tren = jumlah passing grade ketiga subtes dari Aturan CAT sesi terakhir. · Ambang kebutuhan umum adalah per subtes; garis total hanya acuan visual seperti diminta AC.
- 30-11-2026 · FR-HSL-002 · Soal TKP di Pembahasan berstatus "Terjawab"/"Tidak dijawab" (bukan benar/salah); bobot hanya dikirim bila pembahasan terbuka. Filter "Salah" hanya berisi soal TWK/TIU. · TKP tidak mengenal benar/salah (glosarium PRD).
- 30-11-2026 · FR-HSL-001 · "Kerjakan Lagi" di halaman Hasil hanya tampil bila paket masih Tayang dan peserta masih berhak (paket Premium butuh PRM aktif). · Mengikuti aturan mulai sesi FR-TRY-002.
- 30-11-2026 · FR-PKT-003 · Webhook dengan payload yang tidak bisa dipetakan dibalas 400 (bukan 401) dan dicatat ke log; signature tidak cocok dibalas 401. Transaksi dengan `refId` yang sudah tercatat tetapi `message_id` berbeda diabaikan (200). · AC hanya mengatur signature dan idempotensi; refId unik di skema.
- 30-11-2026 · FR-PKT-001 · Jawaban FAQ pembayaran ("Berapa lama nomor transaksi bisa diklaim?", "Saya kehilangan nomor transaksi", "Apakah bisa dipakai di 2 perangkat?") ditulis sendiri karena PRD hanya memberi pertanyaannya. Isinya mengikuti aturan PRD (klaim sekali, masa aktif dihitung sejak klaim, batas 2 perangkat). · Perlu ditinjau pemilik produk.
- 30-11-2026 · FR-PKT-004 · Gambar contoh email bukti Lynk.id diganti ilustrasi sederhana dengan nomor transaksi contoh sampai transaksi uji dilakukan (Lampiran F no. 1). · TODO ditulis di `app/(peserta)/paket/klaim/page.tsx`.
- 30-11-2026 · FR-PKT-008 · Nilai awal Pengaturan Paket: Rp50.000 dan `https://lynk.id/asnkeren` (diganti Admin setelah produk Lynk.id dibuat). · PRD tidak menyebut URL produk.
- 30-11-2026 · FR-PKT-004 · Peserta Premium juga bisa membuka `/paket/klaim` untuk memperpanjang (FR-PKT-004 "PRM → diperpanjang"), sehingga halaman /paket untuk PRM juga menampilkan tautan "Sudah bayar? Klaim di sini". · Tanpa tautan itu PRM tidak punya jalan ke halaman klaim.
- 30-11-2026 · FR-PKT-005 · Berakhirnya masa aktif tidak memerlukan pembaruan data: status Premium selalu dihitung dari `premiumSampai >= sekarang` di setiap permintaan. Tugas harian 00.05 WITA hanya mengirim pengingat 7 dan 1 hari (dicatat di `PengingatMasaAktif` agar tidak ganda). · AC "akses juga dicek ulang setiap kali halaman Premium dibuka" terpenuhi otomatis.
- 30-11-2026 · FR-MDL-002 · Pratinjau Admin dari Kelola Modul membuka `/belajar/{slug}?pratinjau=1` dengan banner "Pratinjau Admin"; bab Draf hanya bisa dibuka Admin lewat jalur ini. · FR-KON-007 meminta pratinjau tampilan peserta di tab baru.
- 30-11-2026 · FR-AUT-013 · Hapus akun: sesi login, akun Google/kata sandi, progres modul, dan catatan pengingat dihapus; baris pengguna dianonimkan (nama "Peserta", email acak `.invalid`, status Nonaktif) agar sesi tryout dan ranking tetap utuh. · Sesuai AC "sesi tryout dianonimkan sehingga statistik ranking tetap utuh".
- 30-11-2026 · FR-BRD-001 · Ilustrasi tangkapan layar Layar CAT di hero dibuat dari komponen yang sama (dekoratif, `aria-hidden`), bukan gambar statis. · Selalu konsisten dengan token dan mode gelap.
- 30-11-2026 · FR-BRD-002 · Dokumen legal dibaca dari `content/legal/*.md` saat runtime; H1 dokumen dibuang karena judul halaman dirender sendiri; placeholder `[EMAIL BANTUAN]`, `[EMAIL PRIVASI]`, dan `[DOMAIN]` diisi dari env, placeholder lain (`[TANGGAL BERLAKU]`, `[NAMA PEMILIK / BADAN USAHA]`, dst.) tetap tampil. · CLAUDE.md §12.
- 30-11-2026 · FR-BRD-003 · Bila semua paket Tayang sudah pernah dikerjakan, "Tryout untuk Anda" menampilkan kalimat singkat alih-alih daftar kosong. · AC tidak mengatur keadaan ini.
- 30-11-2026 · FR-INF · Model `InfoRekrutmen` dibuat saat modul BRD karena seksi "Info Rekrutmen Terbaru" di Beranda membutuhkannya. · Ketergantungan BRD → INF (§4.4 PRD).
- 30-11-2026 · FR-INF-003 · Tanggal Acara disimpan sebagai pukul 00.00 WITA pada tanggal yang dipilih; "Jadwal Terdekat" memuat acara dengan tanggal ≥ saat ini. "Tanggal diperbarui" di detail hanya tampil bila berbeda lebih dari 1 menit dari tanggal terbit. · Menghindari tampilan "diperbarui" untuk penyimpanan yang sama dengan penayangan.
- 30-11-2026 · FR-FRM-001 · Form pencarian formasi memakai `GET` biasa sehingga parameter tersimpan di URL dan bisa dibagikan; pencarian kualifikasi mencocokkan setiap kata (AND, tanpa membedakan huruf) dan dipercepat index pg_trgm. Pilihan Instansi berupa dropdown native (browser mendukung ketik untuk mencari), bukan combobox khusus. · Paling sederhana yang memenuhi AC.
- 30-11-2026 · FR-FRM-002 · Tidak ada batas jumlah baris impor formasi selain 20 MB; pratinjau menampilkan 500 baris pertama agar halaman tetap ringan, ringkasan valid/error dan unduh baris error mencakup semua baris. · Data formasi nasional bisa puluhan ribu baris.
- 30-11-2026 · NFR-007 · Untuk kapasitas 500 peserta bersamaan: pool koneksi PostgreSQL per proses 30 (`DB_POOL_MAX`), data soal per paket di Layar CAT di-cache 60 detik di memori (tanpa kunci/bobot), jadwal pemeliharaan di-cache 30 detik, kueri pengguna kedua per permintaan dihapus (field tambahan sudah ada di sesi Better Auth), dan app dijalankan 2 replika di belakang Caddy. Hasil uji beban di `docs/DEPLOY.md` §9. · Satu proses Node terikat CPU saat lonjakan pemuatan Layar CAT.
- 30-11-2026 · Penutup · Worker berjalan dari image `worker` (sumber + dependensi, `tsx`), bukan dari build standalone. Migrasi dan seed produksi dijalankan lewat `docker compose run --rm worker pnpm db:deploy|db:seed`. · Build standalone Next.js tidak memuat skrip di luar aplikasi.
- 30-11-2026 · Penutup · Backup memakai service `postgres:16` dengan skrip `scripts/backup.sh` (pg_dump harian 01.30 WITA, retensi 14 hari), tanpa layanan pihak ketiga. · Paling sederhana; penyalinan ke luar VPS dicatat sebagai langkah operasional di DEPLOY.md.
- 30-11-2026 · CLAUDE.md §6 · Pengecualian aturan "tanpa kode hex di komponen": `app/manifest.ts` dan `viewport.themeColor` di `app/layout.tsx` (API metadata Next.js tidak menerima CSS variable; nilainya disalin dari token), logo Google di tombol "Lanjutkan dengan Google" (pedoman merek Google mewajibkan warna asli), dan overlay dialog `bg-black/10` bawaan shadcn. · Tidak ada alternatif berbasis token untuk ketiganya.
