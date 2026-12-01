# Checklist Rilis

Satu tempat untuk menjawab "apakah ASN Keren siap dibuka untuk umum?". Kode untuk ke-57 FR sudah selesai dan teruji (lihat [`PROGRES.md`](PROGRES.md)); sisanya keputusan, konfigurasi, dan konten di bawah ini.

Status per 1 Desember 2026. Centang setiap butir yang selesai dan commit perubahannya.

## A. Keputusan pemilik produk (PRD Lampiran F)

- [ ] **Domain resmi** dibeli dan DNS bisa diatur.
- [ ] **Penyedia dan lokasi VPS** dipilih: di Indonesia, minimal 2 vCPU / 4 GB / SSD 40 GB.
- [ ] **Rilis kilat sebelum SKD**: perlu atau tidak (Lampiran F no. 3). Seluruh lingkup sudah dibangun, jadi keputusan ini hanya memengaruhi jadwal.
- [ ] **Jendela pemeliharaan** final. Nilai sekarang ada di `lib/pemeliharaan.ts`: Selasa/Rabu 02.00–04.00 WITA, masa beku SKD 19 Januari – 21 Februari 2027.
- [ ] **Jawaban FAQ pembayaran** di `/paket` ditinjau. Teksnya ditulis developer karena PRD hanya memberi pertanyaannya (lihat KEPUTUSAN.md, FR-PKT-001).

## B. Hukum dan regulasi

- [ ] Placeholder di `content/legal/syarat-ketentuan.md` dan `content/legal/kebijakan-privasi.md` diisi: `[NAMA PEMILIK / BADAN USAHA]`, `[ALAMAT]`, `[NOMOR INDUK BERUSAHA]`, `[TANGGAL BERLAKU]`, `[NAMA PENYEDIA, LOKASI SERVER]`, `[NAMA PENYEDIA SMTP]`, dan `[JUMLAH]` (jam gangguan layanan yang memberi hak pengembalian dana, S&K 4.2). `[EMAIL BANTUAN]`, `[EMAIL PRIVASI]`, dan `[DOMAIN]` sudah otomatis dari env.
- [ ] Kedua dokumen ditinjau konsultan hukum.
- [ ] Pendaftaran PSE Lingkup Privat lewat OSS (butuh NIB) **sebelum beroperasi** (lihat RISET.md).
- [ ] Pemeriksaan kewajiban menunjuk Pejabat Pelindungan Data (UU 27/2022, PP 33/2026).

## C. Server dan infrastruktur

Langkah rinci ada di [`DEPLOY.md`](DEPLOY.md).

- [ ] VPS terpasang, Docker berjalan, firewall hanya SSH/80/443.
- [ ] `.env` produksi lengkap dengan rahasia baru, tidak memakai nilai contoh.
- [ ] DNS `A` untuk `@` dan `www` mengarah ke VPS; HTTPS aktif (Caddy).
- [ ] Migrasi dan seed produksi dijalankan; kata sandi Admin awal diganti.
- [ ] Backup harian berjalan, dan satu kali **uji pemulihan** ke basis data terpisah berhasil.
- [ ] Salinan backup dan folder unggahan disalin ke penyimpanan lain di Indonesia.
- [ ] Pemantau uptime eksternal memantau `https://<DOMAIN>/masuk`.
- [ ] **Uji beban diulang di VPS** (500 peserta, `scripts/uji-beban.ts` terhadap salinan staging). Hasil di laptop pengembang: simpan jawaban p95 121 ms, nol galat. Catat hasil VPS di DEPLOY.md §10.

## D. Email

- [ ] SMTP hosting domain diisi di `.env`.
- [ ] Record SPF, DKIM, dan DMARC terpasang.
- [ ] Email uji ke mail-tester mendapat skor baik, dan email verifikasi masuk ke kotak masuk Gmail (bukan spam).
- [ ] Alamat `bantuan@` dan `privasi@` domain bisa menerima email.

## E. Masuk dengan Google

- [ ] Proyek Google Cloud dibuat, layar persetujuan OAuth diisi (nama aplikasi, logo, tautan Kebijakan Privasi) dan diterbitkan.
- [ ] Redirect URI `https://<DOMAIN>/api/auth/callback/google` terdaftar.
- [ ] Uji manual: daftar dengan Google, dan masuk dengan Google memakai email yang sudah terdaftar lewat kata sandi (harus tertaut ke akun yang sama).

## F. Pembayaran Lynk.id (Lampiran F no. 1)

- [ ] Produk Premium dibuat di Lynk.id; konten produk berisi tautan `https://<DOMAIN>/paket/klaim` dan instruksi klaim.
- [ ] URL webhook `https://<DOMAIN>/api/webhooks/lynk` dan merchant key diatur.
- [ ] **Satu transaksi uji** dilakukan. Lalu:
  - [ ] Payload asli disimpan ke `tests/fixtures/lynk-webhook.json` (hapus field `_catatan`).
  - [ ] `parseLynkPayload()` di `lib/lynk.ts` disesuaikan, dan `pnpm test` hijau.
  - [ ] Transaksi uji muncul di **Admin › Transaksi** dan berhasil diklaim lewat `/paket/klaim`.
  - [ ] Ilustrasi email bukti di `/paket/klaim` diganti tangkapan layar email asli (TODO di `app/(peserta)/paket/klaim/page.tsx`).
- [ ] Harga dan URL produk diisi di **Admin › Transaksi › Pengaturan**.

## G. Konten minimum

Lihat [`PANDUAN-ADMIN.md`](PANDUAN-ADMIN.md) untuk caranya.

- [ ] Bank soal cukup untuk paket yang akan ditayangkan (satu paket SKD = 110 soal: 30 TWK, 35 TIU, 45 TKP).
- [ ] Minimal 1 paket Gratis Tayang, dengan beberapa soal Contoh Pembahasan.
- [ ] Paket Premium Tayang, cukup banyak agar harga sepadan.
- [ ] Bab modul belajar untuk topik utama TWK, TIU, dan TKP.
- [ ] Info rekrutmen terkini dengan tautan sumber resmi.
- [ ] Periode formasi aktif (bila data resmi sudah terbit).
- [ ] Data uji (`*@uji.local`, paket "Tryout SKD …" dari `seed.test.ts`) **tidak ada** di basis data produksi.

## H. Uji akhir di produksi

Jalankan dengan akun sungguhan setelah semua butir di atas selesai:

- [ ] Daftar dengan email → verifikasi → kerjakan tryout gratis sampai selesai → hasil, ranking, dan pembahasan terkunci.
- [ ] Bayar di Lynk.id → klaim → Premium aktif → pembahasan lengkap terbuka.
- [ ] Layar CAT di ponsel: jawab, muat ulang halaman, jawaban tetap ada.
- [ ] Peringatan browser saat menutup Layar CAT di tengah ujian, dan drawer nomor soal di layar sempit (keduanya diuji manual, lihat PROGRES.md).
- [ ] Mode gelap di Beranda, Layar CAT, dan Pembahasan.
- [ ] Lupa kata sandi → email reset diterima → kata sandi baru berlaku.
