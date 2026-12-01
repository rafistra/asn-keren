# Deploy ASN Keren

Panduan memasang ASN Keren di VPS dengan Docker Compose: `app` (Next.js), `worker` (tugas terjadwal), `db` (PostgreSQL 16), `backup` (pg_dump harian), dan `caddy` (reverse proxy dengan HTTPS otomatis).

> Beberapa nilai masih menunggu keputusan pemilik produk (PRD Lampiran F): domain resmi, penyedia dan lokasi VPS, payload webhook Lynk.id, dan identitas pengelola untuk dokumen hukum. Domain dan alamat email dibaca dari `.env`, sehingga tidak perlu mengubah kode. Daftar lengkap yang harus beres sebelum rilis ada di [`CHECKLIST-RILIS.md`](CHECKLIST-RILIS.md).

## 1. Spesifikasi dan lokasi server

- 2 vCPU, 4 GB RAM, SSD ≥ 40 GB (PRD §2.1, target NFR-007).
- Lokasi server **di Indonesia** agar data pribadi tidak ditransfer ke luar negeri (UU 27/2022). Catat penyedia dan lokasinya di Kebijakan Privasi (`[NAMA PENYEDIA, LOKASI SERVER]`).
- Ubuntu 24.04 LTS atau Debian 12, Docker Engine 27+ dengan plugin Compose.

## 2. Langkah pemasangan

```bash
# 1. Pasang Docker (sebagai root)
curl -fsSL https://get.docker.com | sh
adduser deploy && usermod -aG docker deploy

# 2. Firewall: hanya SSH, HTTP, HTTPS
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable

# 3. Ambil kode (sebagai deploy)
git clone <repo> asn-keren && cd asn-keren

# 4. Isi konfigurasi
cp .env.example .env
nano .env
```

Isi `.env` produksi:

| Variabel | Nilai |
|---|---|
| `DOMAIN` | domain resmi, mis. `asnkeren.id` (tanpa `https://`) |
| `APP_URL` | `https://<DOMAIN>` |
| `DATABASE_URL` | `postgresql://asnkeren:<POSTGRES_PASSWORD>@db:5432/asnkeren` |
| `POSTGRES_PASSWORD` | kata sandi acak panjang (`openssl rand -hex 24`) |
| `BETTER_AUTH_SECRET` | `openssl rand -hex 32` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | dari Google Cloud Console; redirect URI `https://<DOMAIN>/api/auth/callback/google` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP hosting domain (port 465 = TLS, 587 = STARTTLS) |
| `EMAIL_FROM` | `ASN Keren <noreply@<DOMAIN>>` |
| `EMAIL_BANTUAN`, `EMAIL_PRIVASI` | `bantuan@<DOMAIN>`, `privasi@<DOMAIN>` |
| `LYNK_MERCHANT_KEY` | merchant key dari dashboard Lynk.id |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | akun Admin pertama |
| `APP_TIMEZONE` | biarkan `Asia/Makassar` |
| `UPLOAD_DIR` | abaikan; `docker-compose.yml` menimpanya dengan `/data/uploads` (volume `uploads`) |

Opsional (punya nilai bawaan):

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_DB` | `asnkeren` | Bila diubah, sesuaikan juga `DATABASE_URL` |
| `BACKUP_DIR` | `./backup` | Folder di VPS tempat hasil `pg_dump` disimpan |
| `DB_POOL_MAX` | `30` | Koneksi basis data per proses. 2 replika app + worker = 90 koneksi, di bawah batas bawaan PostgreSQL (100). Turunkan bila menambah replika |

```bash
# 5. Bangun dan jalankan basis data terlebih dahulu
docker compose up -d db

# 6. Migrasi skema dan seed (Admin, Aturan CAT SKD 2026, topik awal, pengaturan paket)
docker compose run --rm worker pnpm db:deploy
docker compose run --rm worker pnpm db:seed

# 7. Jalankan semua layanan
docker compose up -d --build
docker compose ps
docker compose logs -f app worker
```

Caddy otomatis meminta sertifikat Let's Encrypt setelah DNS domain mengarah ke IP VPS (record `A` untuk `@` dan `www`).

Setelah aplikasi berjalan:

1. Masuk sebagai Admin di `https://<DOMAIN>/masuk`, lalu ganti kata sandi Admin di basis data bila `SEED_ADMIN_PASSWORD` pernah dibagikan.
2. Isi **Transaksi › Pengaturan**: harga dan URL produk Lynk.id.
3. Di dashboard Lynk.id, atur URL webhook ke `https://<DOMAIN>/api/webhooks/lynk` dan isi konten produk dengan tautan ke `https://<DOMAIN>/paket/klaim` beserta instruksi klaim (FR-PKT-002).
4. Lakukan satu **transaksi uji** Lynk.id, lalu ikuti TODO di `lib/lynk.ts` (Lampiran F no. 1): simpan payload asli ke `tests/fixtures/lynk-webhook.json`, sesuaikan `parseLynkPayload()`, dan ganti ilustrasi di halaman klaim dengan tangkapan layar email bukti.

## 3. Pembaruan aplikasi

```bash
git pull
docker compose build app worker
docker compose run --rm worker pnpm db:deploy   # migrasi baru, bila ada
docker compose up -d app worker
```

Lakukan pembaruan yang membutuhkan downtime di jendela pemeliharaan (NFR-004) dan jadwalkan lewat kartu **Pemeliharaan** di `/admin` minimal 48 jam sebelumnya. Hindari masa beku SKD (19 Januari – 21 Februari 2027), kecuali perbaikan darurat keamanan. Konstanta jendela dan masa beku ada di `lib/pemeliharaan.ts`.

### Impor bahan konten

Batch dari `bahan/siap/` (lihat `bahan/README.md`) disalin ke VPS lalu diimpor lewat service `worker`, yang memasang volume unggahan yang sama dengan app:

```bash
# dari komputer lokal
rsync -a --mkpath bahan/siap/<batch> deploy@<vps>:asn-keren/bahan/siap/

# di VPS
docker compose run --rm -v "$PWD/bahan/siap:/bahan:ro" worker pnpm impor-konten /bahan/<batch> --periksa
docker compose run --rm -v "$PWD/bahan/siap:/bahan:ro" worker pnpm impor-konten /bahan/<batch> --admin <email-admin>
```

Semua hasil berstatus Draf. Hapus folder batch di VPS setelah impor selesai.

### Rollback

Jika versi baru bermasalah, kembali ke commit sebelumnya:

```bash
git log --oneline -5                 # cari commit terakhir yang baik
git checkout <commit>
docker compose build app worker
docker compose up -d app worker
```

Migrasi basis data **tidak** ikut mundur. Jika versi yang dibatalkan membawa migrasi yang mengubah atau menghapus kolom, pulihkan backup yang diambil sebelum pembaruan (§4), atau perbaiki maju dengan migrasi baru. Karena itu, jalankan backup manual sebelum pembaruan yang membawa migrasi:

```bash
docker compose exec db pg_dump -U asnkeren asnkeren | gzip > backup/sebelum-update-$(date +%F-%H%M).sql.gz
```

Setelah masalah selesai, kembali ke `main` dengan `git checkout main`.

## 4. Backup dan pemulihan

- Service `backup` menjalankan `pg_dump` setiap hari pukul **01.30 WITA** ke folder `BACKUP_DIR` (bawaan `./backup`) dan menghapus berkas yang lebih tua dari **14 hari** (NFR-004).
- Salin folder backup ke penyimpanan lain di Indonesia secara berkala (mis. `rclone` ke object storage penyedia VPS), karena backup di disk yang sama tidak melindungi dari kerusakan disk.
- Folder unggahan gambar ada di volume Docker `uploads`. Sertakan dalam salinan berkala:

```bash
docker run --rm -v asn-keren_uploads:/data -v "$PWD/backup":/out alpine tar czf /out/uploads-$(date +%F).tgz -C /data .
```

Pemulihan basis data:

```bash
docker compose stop app worker
gunzip -c backup/asnkeren-YYYYMMDD-HHMM.sql.gz | docker compose exec -T db psql -U asnkeren -d asnkeren
docker compose start app worker
```

Uji pemulihan ke basis data terpisah minimal sebulan sekali.

**Penghapusan data peserta (FR-AUT-013):** data dihapus seketika dari basis data aktif. Salinan di backup ikut hilang setelah rotasi 14 hari, sehingga penghapusan tuntas paling lambat 30 hari setelah permintaan sesuai AC. Jangan memulihkan backup lama tanpa menjalankan ulang penghapusan untuk permintaan yang masuk setelah tanggal backup itu (catat daftar permintaan hapus di audit log: aksi `HAPUS_AKUN_PESERTA`).

## 5. DNS email (SPF, DKIM, DMARC)

Email verifikasi, reset kata sandi, dan pengingat masa aktif dikirim lewat SMTP hosting domain. Agar tidak masuk folder spam, tambahkan record berikut di DNS domain (nilai pasti mengikuti penyedia hosting email):

| Jenis | Nama | Nilai (contoh) |
|---|---|---|
| TXT | `@` | `v=spf1 include:<spf-penyedia-email> -all` |
| TXT | `<selector>._domainkey` | kunci publik DKIM dari panel hosting email |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:dmarc@<DOMAIN>; adkim=s; aspf=s` |

Periksa hasilnya dengan mengirim email uji ke layanan seperti mail-tester, lalu naikkan DMARC ke `p=reject` setelah laporan bersih selama 2–4 minggu.

Email yang gagal terkirim dicoba ulang otomatis oleh worker 3 kali (jeda 1, 5, dan 15 menit), lalu berstatus `GAGAL` di tabel `EmailKeluar` (lihat log worker).

## 6. Tugas terjadwal (service `worker`)

| Jadwal | Tugas |
|---|---|
| Tiap menit | Menutup Sesi Tryout yang melewati batas waktu dan menilainya (FR-TRY-005); mengirim ulang email yang gagal |
| 00.05 WITA harian | Email pengingat masa aktif Premium 7 dan 1 hari sebelum berakhir (FR-PKT-005); membersihkan token dan catatan percobaan yang kedaluwarsa |

Status Premium dihitung langsung dari tanggal berakhir di setiap permintaan, sehingga akses Premium berakhir tepat pukul 23.59 WITA tanpa menunggu worker.

## 7. Pemantauan

- `docker compose logs -f app worker` untuk galat aplikasi, webhook Lynk.id (`[lynk]`), dan email (`[email]`).
- Pantau uptime `https://<DOMAIN>/masuk` dari layanan pemantau eksternal (target uptime ≥ 99% per bulan, NFR-004).
- Periksa ruang disk dan ukuran folder backup setiap minggu.

## 8. Prosedur insiden data pribadi

Mengikuti UU 27/2022 dan PP 33/2026 (berlaku 16 Januari 2027):

1. Isolasi: hentikan layanan yang terdampak (`docker compose stop app`), ganti rahasia yang mungkin bocor (`BETTER_AUTH_SECRET` mengakhiri semua sesi login, `LYNK_MERCHANT_KEY`, kata sandi basis data dan SMTP).
2. Kumpulkan bukti: log Caddy/app/worker dan audit log Admin (`AuditLog`).
3. Dalam **3 × 24 jam** sejak kegagalan pelindungan data dipastikan, beri tahu peserta yang terdampak (email) dan lembaga pengawas sesuai ketentuan, berisi data yang terungkap, waktu dan cara kejadian, serta upaya penanganan.
4. Catat kronologi dan perbaikan, lalu tinjau ulang konfigurasi keamanan.

## 9. Pemecahan masalah

| Gejala | Periksa | Penyebab umum |
|---|---|---|
| Situs tidak bisa dibuka atau sertifikat tidak valid | `docker compose logs caddy` | DNS belum mengarah ke IP VPS, port 80/443 tertutup firewall, atau `DOMAIN` di `.env` salah. Let's Encrypt membatasi percobaan; perbaiki DNS dulu, lalu `docker compose restart caddy` |
| 502 Bad Gateway | `docker compose ps`, `docker compose logs app` | Container app gagal start: biasanya `DATABASE_URL` salah atau migrasi belum dijalankan |
| Email tidak sampai | `docker compose logs worker \| grep "\[email\]"`, tabel `EmailKeluar` | Kredensial SMTP salah, port salah (465 TLS / 587 STARTTLS), atau masuk spam karena SPF/DKIM/DMARC belum benar (§5) |
| Peserta sudah bayar, transaksi tidak muncul di Admin | `docker compose logs app \| grep "\[lynk\]"` | `signature tidak cocok` (401): `LYNK_MERCHANT_KEY` beda dengan dashboard Lynk.id. `payload tidak dikenali` (400): struktur payload berubah, sesuaikan `parseLynkPayload()` di `lib/lynk.ts`. Tidak ada log sama sekali: URL webhook di dashboard Lynk.id salah. Transaksi hanya tercatat lewat webhook, jadi klaim manual Admin pun menunggu sampai webhook berhasil masuk |
| Masuk dengan Google gagal (`redirect_uri_mismatch`) | Google Cloud Console | Redirect URI tidak persis `https://<DOMAIN>/api/auth/callback/google`, atau `APP_URL` tidak memakai `https://` |
| Semua peserta tiba-tiba keluar | Riwayat perubahan `.env` | `BETTER_AUTH_SECRET` berubah. Ini memang mengakhiri semua sesi |
| Gambar soal hilang setelah deploy ulang | `docker volume ls` | Volume `uploads` terhapus (mis. `docker compose down -v`). Pulihkan dari arsip unggahan (§4). Jangan pernah memakai `down -v` di produksi |
| Sesi tryout tidak tertutup saat waktu habis | `docker compose logs worker` | Worker mati. Sesi tetap ditutup saat peserta membukanya, tetapi hasil dan ranking tertunda sampai worker jalan lagi |
| Disk penuh | `df -h`, `du -sh backup` | Backup tidak terhapus (cek log service `backup`) atau log Docker membesar (`docker system prune` untuk image lama) |

Basis data bisa diperiksa langsung dengan:

```bash
docker compose exec db psql -U asnkeren -d asnkeren
```

## 10. Uji beban (NFR-007)

Lihat `scripts/uji-beban.ts`. Jalankan terhadap salinan produksi (bukan produksi aktif):

```bash
DATABASE_URL=<db-uji> pnpm exec tsx scripts/uji-beban.ts --url https://<staging> --peserta 500 --detik 120
```

Skrip menyiapkan 500 akun peserta dengan sesi tryout berjalan, lalu setiap peserta memuat Layar CAT sekali dan menyimpan jawaban setiap 3–6 detik seperti peserta sungguhan. Untuk beberapa replika, berikan URL dipisah koma. Hasilnya berupa persentil waktu respons dan jumlah galat.

### Hasil 30-11-2026 (mesin pengembang, `next start`, PostgreSQL 16 lokal)

Skenario terberat: 500 peserta **memulai** dalam 10 detik pertama (≈ 50 pemuatan Layar CAT per detik), lalu menyimpan jawaban selama 90 detik.

| Konfigurasi | Muat Layar CAT p50 / p95 | Simpan jawaban p50 / p95 / p99 | Galat |
|---|---|---|---|
| 1 proses app (sebelum optimasi) | 11,3 s / 14,3 s | 142 / 1.383 / 4.524 ms | 0 |
| 1 proses app (pool 30, cache soal paket, tanpa kueri pengguna ganda) | 3,2 s / 7,6 s | 49 / 356 / 903 ms | 0 |
| **2 proses app** (konfigurasi `docker-compose.yml`) | **1,7 s / 2,6 s** | **38 / 121 / 691 ms** | **0** |

Catatan: perpindahan antarsoal di Layar CAT tidak memanggil server (NFR-001), sehingga yang dirasakan peserta selama mengerjakan adalah latensi simpan jawaban di latar belakang. Pemuatan awal Layar CAT p95 2,6 s terjadi pada lonjakan ekstrem; kedatangan peserta yang lebih tersebar menghasilkan angka lebih rendah. Ulangi uji ini di VPS sebenarnya (2 vCPU / 4 GB) sebelum rilis, karena mesin pengembang berbeda.
