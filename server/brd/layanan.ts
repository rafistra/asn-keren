// Dasbor Peserta (FR-BRD-003, FR-BRD-004).
import { bolehAkses, type PenggunaAkses } from "@/lib/akses";
import { db } from "@/lib/db";
import { isPremium, sisaHari } from "@/lib/waktu";
import { progresPerSubtes } from "@/server/mdl/layanan";
import { infoAturan, tutupJikaKedaluwarsa } from "@/server/try/layanan";

type Pengguna = NonNullable<PenggunaAkses> & { id: string; premiumSampai: Date | null; emailVerified: boolean; name: string };

export const BATAS_BANNER_MASA_AKTIF = 7;

export function namaDepan(nama: string) {
  return nama.trim().split(/\s+/)[0] ?? nama;
}

export async function dataDasbor(user: Pengguna, sekarang = new Date()) {
  await tutupJikaKedaluwarsa(user.id, sekarang);
  const premium = bolehAkses(user, "PREMIUM", { sekarang });
  const [berjalan, terakhir, paket, dikerjakan, progres] = await Promise.all([
    db.sesiTryout.findFirst({ where: { userId: user.id, status: "BERJALAN" }, include: { paket: { select: { id: true, nama: true } }, _count: { select: { jawaban: { where: { opsiLabel: { not: null } } } } } } }),
    db.sesiTryout.findFirst({
      where: { userId: user.id, status: "SELESAI" },
      orderBy: { ditutupAt: "desc" },
      include: { paket: { select: { nama: true, aturanCat: true } } },
    }),
    db.paketTryout.findMany({ where: { status: "TAYANG" }, orderBy: [{ urutan: "asc" }, { createdAt: "asc" }], include: { aturanCat: true, _count: { select: { soal: true } } } }),
    db.sesiTryout.findMany({ where: { userId: user.id }, select: { paketId: true }, distinct: ["paketId"] }),
    progresPerSubtes(user.id),
  ]);
  const sudah = new Set(dikerjakan.map((d) => d.paketId));
  const untukAnda = paket
    .filter((p) => !sudah.has(p.id))
    .slice(0, 3)
    .map((p) => ({ id: p.id, nama: p.nama, jenis: p.jenis, info: infoAturan(p.aturanCat), terkunci: p.jenis === "PREMIUM" && !premium }));
  const sisa = premium && user.premiumSampai ? sisaHari(user.premiumSampai, sekarang) : null;
  return {
    namaDepan: namaDepan(user.name),
    belumVerifikasi: !user.emailVerified,
    premium,
    premiumSampai: premium ? user.premiumSampai : null,
    bannerMasaAktif: sisa !== null && sisa <= BATAS_BANNER_MASA_AKTIF ? Math.max(0, sisa) : null,
    berjalan: berjalan
      ? { sesiId: berjalan.id, paketId: berjalan.paket.id, nama: berjalan.paket.nama, sisaMs: berjalan.batasWaktu.getTime() - sekarang.getTime(), terjawab: berjalan._count.jawaban }
      : null,
    skorTerakhir: terakhir
      ? {
          sesiId: terakhir.id,
          nama: terakhir.paket.nama,
          total: terakhir.skorTotal ?? 0,
          memenuhiPg: Boolean(terakhir.memenuhiPg),
          subtes: [
            { subtes: "TWK", skor: terakhir.skorTwk ?? 0, pg: terakhir.paket.aturanCat.pgTwk, maks: terakhir.paket.aturanCat.jumlahTwk * terakhir.paket.aturanCat.nilaiBenar },
            { subtes: "TIU", skor: terakhir.skorTiu ?? 0, pg: terakhir.paket.aturanCat.pgTiu, maks: terakhir.paket.aturanCat.jumlahTiu * terakhir.paket.aturanCat.nilaiBenar },
            { subtes: "TKP", skor: terakhir.skorTkp ?? 0, pg: terakhir.paket.aturanCat.pgTkp, maks: terakhir.paket.aturanCat.jumlahTkp * 5 },
          ],
        }
      : null,
    untukAnda,
    progres,
  };
}

export { isPremium };
