// Sumber: content/faq.md (6 pertanyaan final, FR-BRD-001). Teks disalin tanpa perubahan.
export type ItemFaq = { tanya: string; jawab: string };

export const FAQ: ItemFaq[] = [
  {
    tanya: "Apakah tryout gratisnya benar-benar gratis?",
    jawab: "Ya. Setelah mendaftar dan memverifikasi email, Anda bisa mengerjakan 2 tryout SKD lengkap, melihat skor per subtes dan peringkat Anda, serta membaca beberapa contoh pembahasan. Tanpa kartu kredit dan tanpa batas waktu.",
  },
  {
    tanya: "Apa bedanya paket Gratis dan Premium?",
    jawab: "Paket Gratis berisi 2 tryout, skor, ranking, status benar/salah per soal, dan contoh pembahasan. Paket Premium (Rp50.000, aktif 12 bulan sejak aktivasi) menambahkan 10 tryout premium, pembahasan lengkap untuk semua soal, modul belajar TWK, TIU, dan TKP, serta analisis topik terlemah Anda.",
  },
  {
    tanya: "Bagaimana cara mengaktifkan Paket Premium?",
    jawab: "Bayar di halaman ASN Keren di Lynk.id. Setelah pembayaran berhasil, Anda menerima email bukti pembayaran dari Lynk.id. Salin nomor transaksinya, lalu masukkan di menu Paket › Klaim Paket. Paket langsung aktif selama 12 bulan. Jika Anda sudah Premium, klaim berikutnya memperpanjang masa aktif 12 bulan.",
  },
  {
    tanya: "Apakah penilaiannya sama dengan tes BKN?",
    jawab: "Simulasi kami mengikuti ketentuan SKD dalam Keputusan Menteri PANRB Nomor 674 Tahun 2026: 110 soal (30 TWK, 35 TIU, 45 TKP) dalam 100 menit. Jawaban benar TWK dan TIU bernilai 5, salah atau kosong bernilai 0. Setiap opsi TKP bernilai 1–5, dan yang kosong bernilai 0. Ambang batas kebutuhan umum: TWK 65, TIU 80, TKP 166. Soal kami adalah soal latihan yang disusun mengikuti materi SKD, bukan soal asli BKN.",
  },
  {
    tanya: "Bisakah dikerjakan di HP?",
    jawab: "Bisa. ASN Keren berjalan di browser HP, tablet, dan laptop, dan bisa dipasang ke layar utama seperti aplikasi. Karena SKD asli dikerjakan di komputer, kami menyarankan memakai laptop untuk tryout lengkap agar terbiasa dengan tampilan CAT.",
  },
  {
    tanya: "Apakah ASN Keren aplikasi resmi pemerintah?",
    jawab: "Bukan. ASN Keren adalah layanan latihan mandiri dan tidak berafiliasi dengan BKN maupun Kementerian PANRB. Pendaftaran CPNS hanya dilakukan di portal resmi SSCASN BKN (sscasn.bkn.go.id). Kami tidak pernah meminta biaya pendaftaran CPNS atau menjanjikan kelulusan.",
  },
];
