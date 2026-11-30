// Tugas terjadwal yang dijalankan worker (CLAUDE.md §11 langkah 10).
import { db } from "@/lib/db";
import { prosesAntreanEmail } from "@/lib/email";
import { kirimPengingatMasaAktif } from "@/server/pkt/layanan";
import { tutupSesiKedaluwarsa } from "@/server/try/layanan";

/** Tiap menit: tutup sesi tryout yang melewati batas waktu (FR-TRY-005) dan kirim ulang email gagal. */
export async function tugasPerMenit(sekarang = new Date()) {
  const ditutup = await tutupSesiKedaluwarsa(sekarang);
  const email = await prosesAntreanEmail(sekarang);
  return { ditutup, email };
}

/** Harian 00.05 WITA: pengingat masa aktif Premium 7 dan 1 hari (FR-PKT-005) dan pembersihan data sementara. */
export async function tugasHarian(sekarang = new Date()) {
  const pengingat = await kirimPengingatMasaAktif(sekarang);
  const sebulan = new Date(sekarang.getTime() - 31 * 86_400_000);
  const [sesiBerakhir, percobaan, verifikasi] = await Promise.all([
    db.sesiBerakhir.deleteMany({ where: { waktu: { lt: sebulan } } }),
    db.percobaan.deleteMany({ where: { waktu: { lt: new Date(sekarang.getTime() - 2 * 86_400_000) } } }),
    db.verification.deleteMany({ where: { expiresAt: { lt: sekarang } } }),
  ]);
  return { pengingat, dibersihkan: sesiBerakhir.count + percobaan.count + verifikasi.count };
}
