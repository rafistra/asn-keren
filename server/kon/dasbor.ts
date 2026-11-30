import { db } from "@/lib/db";
import { tanggalWita, dariWita } from "@/lib/waktu";

/** FR-KON-001: angka utama, pekerjaan tertunda, dan pendaftaran harian 30 hari. */
export async function ringkasanAdmin(sekarang = new Date()) {
  const peserta = { role: "PESERTA" as const, dihapusAt: null };
  const [total, terverifikasi, premium, sesi7, soalDraf, babDraf, trxLama] = await Promise.all([
    db.user.count({ where: peserta }),
    db.user.count({ where: { ...peserta, emailVerified: true } }),
    db.user.count({ where: { ...peserta, premiumSampai: { gte: sekarang } } }),
    db.sesiTryout.count({ where: { mulaiAt: { gte: new Date(sekarang.getTime() - 7 * 86_400_000) } } }),
    db.soal.count({ where: { status: "DRAF" } }),
    db.babModul.count({ where: { status: "DRAF" } }),
    db.transaksiLynk.count({ where: { status: "BELUM_DIKLAIM", diterimaAt: { lt: new Date(sekarang.getTime() - 86_400_000) } } }),
  ]);
  const konversi = terverifikasi === 0 ? 0 : Math.round((premium / terverifikasi) * 1000) / 10;

  const t = tanggalWita(sekarang);
  const awal = dariWita(t.tahun, t.bulan, t.hari - 29);
  const daftar = await db.user.findMany({ where: { ...peserta, createdAt: { gte: awal } }, select: { createdAt: true } });
  const hari = Array.from({ length: 30 }, (_, i) => {
    const d = dariWita(t.tahun, t.bulan, t.hari - 29 + i);
    const w = tanggalWita(d);
    return { kunci: `${w.tahun}-${w.bulan}-${w.hari}`, tanggal: d, jumlah: 0 };
  });
  const indeks = new Map(hari.map((h, i) => [h.kunci, i]));
  for (const u of daftar) {
    const w = tanggalWita(u.createdAt);
    const i = indeks.get(`${w.tahun}-${w.bulan}-${w.hari}`);
    if (i !== undefined) hari[i].jumlah += 1;
  }
  return {
    total,
    premium,
    konversi,
    sesi7,
    perluTindakan: [
      { label: "Soal Draf", jumlah: soalDraf, href: "/admin/soal?status=draf" },
      { label: "Bab modul Draf", jumlah: babDraf, href: "/admin/modul?status=draf" },
      { label: "Transaksi Belum Diklaim > 24 jam", jumlah: trxLama, href: "/admin/transaksi?status=belum&lama=1" },
    ],
    pendaftaran: hari.map(({ tanggal, jumlah }) => ({ tanggal, jumlah })),
  };
}
