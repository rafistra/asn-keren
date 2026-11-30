import { env } from "@/lib/env";

// Copywriting final dari AC PRD (modul AUT). Disalin persis.
export const PESAN = {
  googleBatal: "Masuk dengan Google dibatalkan.",
  googleGagal: "Tidak dapat terhubung ke Google. Coba lagi atau masuk dengan email.",
  emailTerdaftar: "Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa Kata Sandi.",
  galatServer: "Terjadi kesalahan pada server. Coba lagi.",
  verifikasiBerhasil: "Email berhasil diverifikasi.",
  verifikasiTidakBerlaku: "Tautan verifikasi tidak berlaku lagi.",
  kirimUlangBatas: "Batas pengiriman tercapai. Coba lagi dalam 1 jam.",
  bannerVerifikasi: "Verifikasi email Anda untuk melanjutkan.",
  masukSalah: "Email atau kata sandi salah.",
  masukTerkunci: "Terlalu banyak percobaan. Coba lagi dalam 15 menit.",
  akunNonaktif: () => `Akun Anda dinonaktifkan. Hubungi kami di ${env.EMAIL_BANTUAN} untuk informasi lebih lanjut.`,
  resetTerkirim: "Jika email terdaftar, tautan reset telah dikirim. Periksa kotak masuk atau folder spam.",
  resetTidakBerlaku: "Tautan reset tidak berlaku lagi. Minta tautan baru.",
  resetBerhasil: "Kata sandi berhasil diubah. Silakan masuk.",
  keluarPerangkatLain: "Anda keluar karena akun ini masuk di perangkat lain.",
  perangkatDikeluarkan: "Perangkat berhasil dikeluarkan.",
  sandiSaatIniSalah: "Kata sandi saat ini salah.",
  sandiDiubah: "Kata sandi berhasil diubah.",
  perubahanDisimpan: "Perubahan disimpan.",
  akunDinonaktifkan: "Akun dinonaktifkan.",
  akunDiaktifkan: "Akun diaktifkan kembali.",
  akunDihapus: "Akun dan data peserta telah dihapus.",
} as const;
