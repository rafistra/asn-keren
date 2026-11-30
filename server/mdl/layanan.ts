// Modul Belajar (Bab 7 PRD).
import { bolehAkses, type PenggunaAkses } from "@/lib/akses";
import { db } from "@/lib/db";
import { SUBTES, type SubtesT } from "@/lib/soal";

type Pengguna = NonNullable<PenggunaAkses> & { id: string };

/** FR-MDL-001: daftar bab Tayang per subtes (Draf tidak tampil, RB-KON-001). */
export async function daftarBab(user: Pengguna, subtes: SubtesT) {
  const premium = bolehAkses(user, "PREMIUM");
  const bab = await db.babModul.findMany({
    where: { subtes, status: "TAYANG" },
    orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
    select: { id: true, judul: true, slug: true, ringkasan: true, estimasiMenit: true },
  });
  // Progres tetap tersimpan setelah Premium berakhir, tetapi hanya ditampilkan untuk PRM (FR-MDL-003).
  const selesai = premium ? new Set((await db.progresBab.findMany({ where: { userId: user.id, babId: { in: bab.map((b) => b.id) } } })).map((p) => p.babId)) : new Set<string>();
  return { premium, bab: bab.map((b, i) => ({ ...b, nomor: i + 1, selesai: selesai.has(b.id) })) };
}

/** Persentase/jumlah bab selesai per subtes (FR-MDL-001 dan kartu "Progres Belajar" di dasbor). */
export async function progresPerSubtes(userId: string) {
  const [total, selesai] = await Promise.all([
    db.babModul.groupBy({ by: ["subtes"], where: { status: "TAYANG" }, _count: { _all: true } }),
    db.progresBab.findMany({ where: { userId, bab: { status: "TAYANG" } }, select: { bab: { select: { subtes: true } } } }),
  ]);
  return SUBTES.map((s) => ({
    subtes: s,
    total: total.find((t) => t.subtes === s)?._count._all ?? 0,
    selesai: selesai.filter((x) => x.bab.subtes === s).length,
  }));
}

/** FR-MDL-002: materi bab. GRT menerima judul dan ringkasan saja; isi tidak dikirim. */
export async function ambilBab(user: Pengguna, slug: string, opsi: { pratinjauAdmin?: boolean } = {}) {
  const bab = await db.babModul.findUnique({ where: { slug } });
  if (!bab) return null;
  const admin = opsi.pratinjauAdmin && bolehAkses(user, "DRAF");
  if (bab.status !== "TAYANG" && !admin) return null;
  const terbuka = admin || bolehAkses(user, "PREMIUM");
  const saudara = await db.babModul.findMany({
    where: { subtes: bab.subtes, ...(admin ? {} : { status: "TAYANG" }) },
    orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
    select: { id: true, judul: true, slug: true },
  });
  const idx = saudara.findIndex((b) => b.id === bab.id);
  const selesai = terbuka && !admin ? new Set((await db.progresBab.findMany({ where: { userId: user.id, babId: { in: saudara.map((b) => b.id) } } })).map((p) => p.babId)) : new Set<string>();
  return {
    bab: { id: bab.id, subtes: bab.subtes, judul: bab.judul, ringkasan: bab.ringkasan, estimasiMenit: bab.estimasiMenit, status: bab.status, isi: terbuka ? bab.isi : null },
    terbuka,
    selesai: selesai.has(bab.id),
    daftarIsi: saudara.map((b) => ({ ...b, selesai: selesai.has(b.id), aktif: b.id === bab.id })),
    sebelumnya: idx > 0 ? saudara[idx - 1] : null,
    berikutnya: idx >= 0 && idx < saudara.length - 1 ? saudara[idx + 1] : null,
  };
}

/** FR-MDL-003: tandai/batal tandai selesai (hanya PRM). */
export async function ubahSelesai(user: Pengguna, babId: string, selesai: boolean) {
  if (!bolehAkses(user, "PREMIUM")) return { ok: false as const, pesan: "Materi tersedia di Paket Premium." };
  const bab = await db.babModul.findFirst({ where: { id: babId, status: "TAYANG" } });
  if (!bab) return { ok: false as const, pesan: "Bab tidak ditemukan." };
  if (selesai) {
    await db.progresBab.upsert({ where: { userId_babId: { userId: user.id, babId } }, create: { userId: user.id, babId }, update: {} });
  } else {
    await db.progresBab.deleteMany({ where: { userId: user.id, babId } });
  }
  return { ok: true as const, selesai };
}
