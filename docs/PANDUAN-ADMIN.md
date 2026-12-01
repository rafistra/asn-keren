# Panduan Admin

Panduan memakai backoffice ASN Keren di `/admin`. Masuk lewat `/masuk` dengan akun Admin. Akun Admin dibuat lewat seed, bukan lewat pendaftaran.

Setiap perubahan data oleh Admin dicatat di audit log.

## Urutan mengisi konten pertama kali

1. Periksa **Aturan CAT** (versi "SKD 2026" sudah tersedia dari seed).
2. Periksa daftar **Topik** di **Bank Soal**, tambah bila perlu.
3. Masukkan soal: impor Excel atau tulis satu per satu, lalu tayangkan.
4. Susun **Paket Tryout** dari soal yang sudah Tayang, lalu tayangkan paketnya.
5. Isi **Modul Belajar**, **Info Rekrutmen**, dan **Formasi**.
6. Isi harga dan URL produk di **Transaksi › Pengaturan**.

## 1. Aturan CAT

Menu **Aturan CAT** berisi komposisi soal per subtes, durasi, nilai benar/salah, dan passing grade.

- Versi yang sudah dipakai paket **tidak bisa diubah**, agar skor lama tidak berubah. Untuk aturan baru, klik **Buat Versi Baru**.
- **Jadikan Aktif** menentukan versi bawaan untuk paket baru. Paket lama tetap memakai versinya sendiri.

## 2. Topik

Di **Bank Soal**, bagian **Topik**: tambah, ubah nama, atau hapus topik per subtes. Nama topik unik per subtes. Topik dipakai untuk mengelompokkan soal dan untuk Analisis Kelemahan peserta.

## 3. Bank Soal

### Impor dari Excel

1. **Bank Soal › Impor Excel**, lalu klik **Unduh Template**.
2. Isi satu baris per soal. Kolom:

   | Kolom | Isi |
   |---|---|
   | Subtes | `TWK`, `TIU`, atau `TKP` |
   | Topik | Nama topik yang **sudah ada** untuk subtes itu (huruf besar/kecil tidak berpengaruh) |
   | Soal | Teks soal |
   | Opsi A – Opsi E | Teks kelima opsi, semua wajib |
   | Kunci | TWK/TIU: huruf `A`–`E`. TKP: kosongkan |
   | Bobot A – Bobot E | TKP: angka 1–5, masing-masing dipakai tepat sekali. TWK/TIU: kosongkan |
   | Pembahasan | Penjelasan jawaban |

3. Batas file: `.xlsx`, maksimal 5 MB dan 500 baris.
4. **Unggah** lalu **Periksa**. Setiap baris berstatus Valid atau Error beserta alasannya. Centang **Tampilkan hanya error** untuk fokus ke baris bermasalah, lalu unduh baris error, perbaiki di Excel, dan impor ulang file itu saja.
5. **Impor** hanya memasukkan baris Valid, semuanya sebagai **Draf**.

Gambar dan tabel tidak bisa diimpor lewat Excel. Tambahkan lewat editor soal setelah impor, atau gunakan impor bahan (§12) yang membawa gambar dan tabel sekaligus.

### Menulis atau mengubah soal

**Bank Soal › Tambah Soal**, atau klik soal di daftar.

- Teks soal dan pembahasan memakai editor teks kaya. Opsi berupa teks biasa dengan gambar opsional (JPG, PNG, atau WebP, maksimal 1 MB).
- **Tampilkan Pratinjau** menampilkan soal seperti di Layar CAT, dalam mode terang dan gelap.
- **Rumus** (pecahan bertingkat, akar, pangkat): klik tombol **Σ** (Sisipkan rumus) di bilah alat teks soal, pembahasan, atau modul. Tulis rumus dengan LaTeX atau klik templat (Pecahan, Pecahan campuran, Pangkat, Akar, dll.); pratinjaunya tampil langsung. Centang **Tampilkan di baris sendiri** untuk rumus panjang. Klik rumus yang sudah ada untuk mengubah atau menghapusnya.
- **Rumus di opsi**: tulis di antara tanda `$`, mis. `$1\frac{1}{4}$`. Hasilnya terlihat di Pratinjau. Tanda dolar biasa ditulis `\$`.
- **Simpan Draf** menyimpan tanpa menayangkan. **Simpan & Tayangkan** membuat soal bisa dipakai di paket.

Batasan:

- Soal yang ada di paket Tayang tidak bisa dijadikan Draf atau dihapus.
- Subtes tidak bisa diubah jika soal sudah masuk paket mana pun.
- Soal yang pernah dikerjakan peserta tidak bisa dihapus.

### Aksi massal

Centang beberapa soal di daftar, lalu **Tayangkan** atau jadikan Draf. Soal yang terkunci di paket Tayang dilewati dan jumlahnya ditampilkan.

## 4. Paket Tryout

1. **Paket Tryout › Paket baru**. Isi nama, jenis (**Gratis** atau **Premium**), dan versi Aturan CAT.
2. **Tambah Soal** per subtes. Hanya soal **Tayang** yang bisa dipilih. Urutan soal di dalam subtes bisa diatur dengan seret dan lepas; urutan subtes selalu TWK → TIU → TKP.
3. Untuk paket **Gratis**, tandai beberapa soal **Contoh Pembahasan**. Peserta Gratis bisa melihat kunci dan pembahasan soal itu sebagai contoh.
4. Kartu **Kelengkapan** menunjukkan apakah jumlah soal per subtes sudah sesuai Aturan CAT dan semua soal berstatus Tayang. Setelah semuanya **Terpenuhi**, klik **Tayangkan Paket**.

Setelah Tayang, komposisi paket terkunci; hanya nama yang bisa diubah. Untuk mengubah isi:

- **Duplikat Paket** membuat salinan Draf yang bisa diubah, lalu tayangkan salinannya.
- **Tarik ke Draf** menyembunyikan paket dari `/tryout`. Peserta yang sedang mengerjakan tetap bisa menyelesaikannya.

Urutan paket di `/tryout` bisa diatur dari daftar paket.

## 5. Modul Belajar

**Modul Belajar › Bab baru**. Isi subtes, topik, judul, slug, ringkasan, dan isi, lalu simpan dan tayangkan. Estimasi waktu baca dihitung otomatis dari jumlah kata.

- **Pratinjau** membuka bab seperti tampilan peserta di tab baru, dengan tanda "Pratinjau Admin".
- **Tarik ke Draf** menghilangkan bab dari daftar peserta.
- Urutan bab bisa diatur per subtes.
- Bab Tayang pertama untuk sebuah topik dipakai sebagai tautan "Pelajari" di Analisis Kelemahan peserta.

## 6. Info Rekrutmen

**Info Rekrutmen › Info baru**. Pilih kategori (Pengumuman, Jadwal, atau Tips), isi judul, ringkasan, isi, **Tautan Sumber Resmi**, dan gambar sampul (opsional). Kategori Jadwal wajib punya **Tanggal Acara**. Info ini muncul di "Jadwal Terdekat" (maksimal 3) sampai tanggalnya lewat.

Selalu cantumkan tautan sumber resmi (BKN, KemenPANRB, atau instansi) agar peserta bisa memeriksa sendiri.

## 7. Formasi

1. **Formasi**: isi **Nama Periode** dan **Tautan Sumber Resmi**, lalu **Simpan Periode**.
2. **Unduh Template**. Kolom: Instansi, Jabatan, Jenjang (`SMA/SMK`, `D3`, `S1/D4`, atau `S2`), Kualifikasi Pendidikan, Provinsi, Lokasi Penempatan, Jenis Formasi, Jumlah Kebutuhan (bilangan bulat > 0). Semua kolom wajib.
3. **Impor Formasi** ke periode itu. Batas file 20 MB, tanpa batas jumlah baris. Pratinjau menampilkan 500 baris pertama; ringkasan Valid/Error dan unduhan baris error mencakup semua baris.
4. Impor ke periode yang sudah berisi data akan **mengganti seluruh data periode itu** setelah konfirmasi **Ganti Data**.
5. **Jadikan Aktif** langsung mengganti data yang dicari peserta di `/formasi`. Hanya satu periode aktif.

## 8. Transaksi dan Premium

### Pengaturan

**Transaksi › Pengaturan**: isi **Harga (Rp)** dan **URL Produk Lynk.id**. Keduanya tampil di halaman `/paket`. Masa aktif Premium tetap 12 bulan.

### Alur normal

Peserta membayar di Lynk.id, Lynk.id mengirim webhook, dan transaksi muncul di **Transaksi** berstatus **Belum Diklaim**. Peserta lalu memasukkan nomor transaksi di `/paket/klaim`. Premium aktif 12 bulan sejak klaim, atau diperpanjang 12 bulan bila masih Premium. Admin tidak perlu melakukan apa pun.

### Klaim manual

Dipakai bila peserta kesulitan mengklaim sendiri, mis. terkena batas 5 percobaan gagal per jam.

1. Cari nomor transaksi atau email di **Transaksi**.
2. Buka transaksi berstatus **Belum Diklaim**, klik **Klaimkan**.
3. Isi email akun peserta, lalu **Klaimkan ke Peserta**.

Pastikan nomor transaksi benar milik peserta itu (minta tangkapan layar email bukti dari Lynk.id). Satu nomor hanya bisa diklaim sekali.

### Membatalkan klaim

**Batalkan Klaim** di transaksi berstatus Diklaim mengurangi masa aktif peserta 12 bulan dan mengembalikan transaksi ke Belum Diklaim. Gunakan hanya untuk klaim yang salah akun.

### Transaksi tidak muncul

Jika peserta sudah membayar tetapi nomornya tidak ada di daftar, webhook kemungkinan gagal. Lihat [`DEPLOY.md` §9](DEPLOY.md#9-pemecahan-masalah). **Payload mentah** di detail transaksi berguna untuk memeriksa data yang dikirim Lynk.id pada transaksi yang tercatat.

## 9. Pengguna

**Pengguna**: cari berdasarkan nama atau email, lihat status paket, metode masuk, sesi aktif, dan transaksi yang diklaim.

- **Nonaktifkan**: peserta tidak bisa masuk sampai diaktifkan kembali.
- **Hapus Permanen**: menjalankan permintaan hapus data peserta (UU PDP). Data pribadi dihapus dan hasil tryout dianonimkan agar ranking tetap utuh. **Tidak bisa dibatalkan.** Permintaan dari peserta wajib ditindaklanjuti; lihat [`DEPLOY.md` §4](DEPLOY.md#4-backup-dan-pemulihan) soal salinan di backup.

## 10. Pemeliharaan

Kartu **Pemeliharaan** di **Dasbor** Admin. Isi **Mulai (WITA)**, **Durasi (menit)** (15–120), dan **Keterangan**, lalu **Jadwalkan**.

- Banner tampil ke peserta sejak 48 jam sebelum mulai, jadi jadwalkan **minimal 48 jam sebelumnya**.
- Menjelang pemeliharaan, tryout baru yang tidak akan selesai sebelum pemeliharaan mulai tidak bisa dimulai.
- **Batalkan Jadwal** langsung menghilangkan banner.

Pedoman waktu (NFR-004). Sistem tidak memaksakannya, jadi Admin yang wajib mematuhinya:

- Jendela normal: Selasa atau Rabu, pukul 02.00–04.00 WITA, maksimal 60 menit, sekali seminggu. Saat Ramadan: 10.00–12.00 WITA.
- Masa beku SKD (19 Januari – 21 Februari 2027): sistem memperingatkan, dan jadwal hanya boleh dilanjutkan untuk perbaikan darurat.

## 11. Dasbor

**Dasbor** Admin menampilkan Total Pengguna, Premium Aktif, Konversi, grafik pendaftaran harian 30 hari, dan daftar **Perlu Tindakan**: jumlah Soal Draf, Bab modul Draf, dan Transaksi Belum Diklaim lebih dari 24 jam. Klik baris untuk membuka daftarnya.

## 12. Impor bahan hasil olahan AI

Untuk mengisi soal dan modul dalam jumlah besar dari materi PDF. Format dan aturan lengkap ada di [`bahan/README.md`](../bahan/README.md).

1. Taruh PDF di `bahan/masuk/<batch>/`, mis. `bahan/masuk/2026-12-twk-pancasila/`.
2. Di Claude Code, minta "olah batch 2026-12-twk-pancasila". AI menulis soal, bab, dan gambar ke `bahan/siap/<batch>/`, memverifikasinya, lalu menulis `LAPORAN.md`.
3. Baca `LAPORAN.md`, terutama bagian **Perlu ditinjau lebih dulu**.
4. Impor. Di komputer lokal:

   ```bash
   pnpm impor-konten bahan/siap/<batch> --admin <email-admin>
   ```

   Di server produksi, lihat [`DEPLOY.md` §3](DEPLOY.md#impor-bahan-konten).
5. Semua hasil masuk sebagai **Draf**. Tinjau satu per satu di **Bank Soal** dan **Modul Belajar** dengan **Pratinjau**, perbaiki di editor bila perlu, lalu tayangkan.

Bila ada berkas error, perbaiki berkasnya lalu jalankan perintah yang sama lagi. Berkas yang sudah diimpor otomatis dilewati. Setelah soal masuk aplikasi, perbaikan dilakukan lewat editor, bukan dengan mengimpor ulang.

AI mempercepat produksi, tetapi **kebenaran kunci jawaban tetap tanggung jawab peninjau**. Jangan menayangkan soal yang belum dibaca.
