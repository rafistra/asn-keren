# Riset Pendukung PRD — 30 November 2026

Ringkasan riset untuk butir Lampiran F PRD. Ini bukan nasihat hukum: dokumen hukum harus ditinjau konsultan hukum sebelum dipublikasikan.

## 1. Aturan CAT SKD terbaru

**Dasar:** Keputusan Menteri PANRB Nomor 674 Tahun 2026 tentang Mekanisme Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD Tahun Anggaran 2026, ditetapkan 20 November 2026.

| Aspek | Ketentuan |
|---|---|
| Jumlah soal | 110: TWK 30, TIU 35, TKP 45 |
| Durasi | 100 menit; 130 menit untuk pelamar disabilitas sensorik netra pada formasi khusus disabilitas |
| Penilaian TWK/TIU | Benar 5, salah atau kosong 0 |
| Penilaian TKP | Setiap opsi 1–5, kosong 0 |
| Nilai maksimal | TWK 150, TIU 175, TKP 225, total 550 |
| Ambang batas kebutuhan umum | TWK ≥ 65, TIU ≥ 80, TKP ≥ 166 (ketiganya wajib) |
| Cumlaude dan diaspora | Kumulatif ≥ 311 dan TIU ≥ 85 |
| Disabilitas dan putra/putri Papua | Kumulatif ≥ 286 dan TIU ≥ 60 |
| Olahragawan berprestasi | Mengikuti nilai terendah pelamar di formasi tersebut |
| Nilai SKD 2024 | Boleh dipakai untuk seleksi 2026 dengan syarat tertentu; pemakainya tidak ikut SKD 2026 |

**Dampak ke PRD:** nilai awal Aturan CAT di FR-KON-006 (30/35/45, 100 menit, 5/0, 1–5, 65/80/166) **sudah sesuai** dengan Kepmen 674/2026. Ambang batas formasi khusus memakai model yang berbeda, yaitu nilai kumulatif ditambah TIU minimal. Model ini belum didukung Aturan CAT di PRD (lihat keputusan K-2 di bawah).

## 2. Jadwal seleksi CPNS 2026

Berdasarkan surat BKN Nomor 7758/B-KS.04.01/SD/K/2026, dikutip media; jadwal dapat berubah.

| Tahap | Tanggal |
|---|---|
| Pendaftaran SSCASN | 27 November – 21 Desember 2026 |
| Seleksi administrasi | 27 November 2026 – 4 Januari 2027 |
| **Pelaksanaan SKD** | **2 – 21 Februari 2027** |
| Pengumuman hasil SKD | 1 – 7 Maret 2027 |
| SKB (CAT) | 30 Maret – 6 April 2027 |
| Pengumuman akhir | 15 – 20 April 2027 |

Jumlah formasi: 154.052.

Selain itu, Ramadan 1448 H diperkirakan 8 Februari – 9 Maret 2027, bertepatan dengan sebagian besar masa SKD.

**Dampak ke rencana:** target "rilis ≤ 4 bulan" (PRD §1.2) jatuh sekitar akhir Maret 2027, **setelah SKD selesai**. Lihat keputusan K-1.

## 3. Dasar hukum layanan

| Aturan | Isi yang relevan | Tindakan |
|---|---|---|
| UU 27/2022 tentang Pelindungan Data Pribadi, berlaku penuh sejak Oktober 2024 | Dasar pemrosesan yang sah, pemberitahuan privasi yang transparan, hak subjek data | Kebijakan Privasi (`content/legal/kebijakan-privasi.md`) |
| PP 33/2026 tentang pelaksanaan UU PDP, berlaku **16 Januari 2027** | Permintaan subjek data ditanggapi 3 × 24 jam; pemberitahuan kegagalan pelindungan data 3 × 24 jam sejak dipastikan; larangan klausul eksonerasi; denda hingga 2% pendapatan tahunan | Kebijakan Privasi; FR-AUT-013 (hak subjek data); prosedur insiden di `docs/DEPLOY.md` |
| UU PDP Pasal 53, setelah Putusan MK 151/PUU-XXII/2024 | Kewajiban menunjuk Pejabat Pelindungan Data jika salah satu syaratnya terpenuhi | Periksa dengan konsultan apakah berlaku untuk ASN Keren |
| Permenkominfo 5/2020 tentang PSE Lingkup Privat | Wajib mendaftar **sebelum beroperasi**, melalui OSS; Komdigi aktif menegur dan memutus akses PSE yang belum terdaftar | Daftar PSE sebelum rilis (butuh NIB) |
| PP 80/2019 tentang PMSE | Pelaku usaha wajib memiliki izin usaha, menyajikan syarat penggunaan, dan transparan soal barang/jasa serta syaratnya | Syarat & Ketentuan; NIB |
| UU 8/1999 tentang Perlindungan Konsumen, Pasal 18 | Klausula baku yang mengalihkan tanggung jawab pelaku usaha dilarang dan batal demi hukum | Syarat & Ketentuan tanpa klausul eksonerasi (§9 draf) |

**Implikasi teknis:**

- Lokasi VPS sebaiknya di Indonesia, agar data tidak ditransfer ke luar negeri.
- Perlu cara menangani permintaan hapus akun dan salinan data → **FR-AUT-013** baru.
- Pemeliharaan terjadwal perlu diumumkan dan tidak boleh memotong sesi tryout → **FR-KON-009** baru.

## 4. Jendela maintenance

Pertimbangan:

1. Peserta belajar di malam hari setelah kerja atau kuliah.
2. Pengguna tersebar di WIB, WITA, dan WIT.
3. Selama Ramadan, aktivitas bergeser ke malam dan waktu sahur.
4. Sesi tryout berlangsung 100 menit dan tidak boleh terpotong.

Usulan:

| Kondisi | Jendela |
|---|---|
| Normal | Selasa atau Rabu, 02.00–04.00 WITA (01.00–03.00 WIB, 03.00–05.00 WIT), paling lama 60 menit, paling sering sekali seminggu |
| Ramadan | 10.00–12.00 WITA |
| Masa beku | Tidak ada maintenance terjadwal dari 14 hari sebelum SKD sampai SKD selesai (19 Januari – 21 Februari 2027), kecuali perbaikan darurat keamanan |
| Pengumuman | Banner paling lambat 48 jam sebelumnya. Sesi tryout baru tidak bisa dimulai jika selesainya melewati awal maintenance |

Angka jam di atas adalah asumsi. Validasi dengan data pemakaian setelah 2–4 minggu rilis.

## Keputusan yang dibutuhkan

- **K-1 · Waktu rilis.** Rilis kilat sebelum SKD (pertengahan Januari 2027) dengan lingkup dipangkas, atau tetap rilis penuh sekitar akhir Maret 2027.
- **K-2 · Formasi khusus.** Hanya mendukung ambang kebutuhan umum di rilis pertama, atau peserta bisa memilih jenis formasinya.
- **K-3 · Pengembalian dana.** Setujui atau ubah usulan di `content/legal/syarat-ketentuan.md` §4.
- **K-4 · Identitas pengelola.** Nama badan usaha, alamat, NIB, email bantuan, email privasi, dan lokasi server.
