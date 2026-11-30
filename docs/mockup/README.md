# Mockup

Acuan tata letak dari kanvas Design. Versi `*Mobile` dan `*Gelap` memuat halaman desktop yang sama lewat `<dc-import>`; isinya identik, hanya lebar atau tema yang berbeda.

| File | Halaman | Route |
|---|---|---|
| `BerandaDesktop.dc.html` | Beranda | `/` |
| `DasborDesktop.dc.html` | Dasbor Peserta (Peserta Gratis) | `/dasbor` |
| `Main.dc.html` | Layar CAT desktop (prop `dark` untuk tema gelap) | `/tryout/{id}/ujian` |
| `CatMobile.dc.html` | Layar CAT mobile | `/tryout/{id}/ujian` |
| `HasilDesktop.dc.html` | Hasil Tryout | `/hasil/{sesiId}` |
| `PembahasanDesktop.dc.html` | Pembahasan versi Peserta Gratis (terkunci) | `/hasil/{sesiId}/pembahasan` |
| `KlaimDesktop.dc.html` | Klaim Paket Premium | `/paket/klaim` |
| `LogoA.dc.html` | Logo terpilih (Arah A · Grid Nomor Soal) | — |

Teks bertanda `[...]` di mockup adalah placeholder. Teks final ada di AC PRD.
