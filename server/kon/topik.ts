import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { SUBTES } from "@/lib/soal";

export async function daftarTopik() {
  const t = await db.topik.findMany({
    orderBy: [{ subtes: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { soal: true, bab: true } } },
  });
  return t.map((x) => ({ id: x.id, subtes: x.subtes, nama: x.nama, jumlahSoal: x._count.soal, jumlahBab: x._count.bab }));
}

const skema = z.object({ subtes: z.enum(SUBTES), nama: z.string().trim().min(1, "Nama topik wajib diisi.").max(80, "Nama topik maksimal 80 karakter.") });
const PESAN_DUPLIKAT = "Nama topik sudah ada di subtes ini.";

export async function tambahTopik(adminId: string, input: unknown) {
  const p = skema.safeParse(input);
  if (!p.success) return { ok: false as const, pesan: p.error.issues[0].message };
  const ada = await db.topik.findFirst({ where: { subtes: p.data.subtes, nama: { equals: p.data.nama, mode: "insensitive" } } });
  if (ada) return { ok: false as const, pesan: PESAN_DUPLIKAT };
  const t = await db.topik.create({ data: p.data });
  await catatAudit({ adminId, aksi: "TAMBAH_TOPIK", entitas: "Topik", entitasId: t.id, data: p.data });
  return { ok: true as const, id: t.id };
}

export async function ubahTopik(adminId: string, id: string, nama: string) {
  const t = await db.topik.findUnique({ where: { id } });
  if (!t) return { ok: false as const, pesan: "Topik tidak ditemukan." };
  const p = skema.safeParse({ subtes: t.subtes, nama });
  if (!p.success) return { ok: false as const, pesan: p.error.issues[0].message };
  const ada = await db.topik.findFirst({ where: { subtes: t.subtes, id: { not: id }, nama: { equals: p.data.nama, mode: "insensitive" } } });
  if (ada) return { ok: false as const, pesan: PESAN_DUPLIKAT };
  await db.topik.update({ where: { id }, data: { nama: p.data.nama } });
  await catatAudit({ adminId, aksi: "UBAH_TOPIK", entitas: "Topik", entitasId: id, data: { dari: t.nama, ke: p.data.nama } });
  return { ok: true as const };
}

/** FR-KON-008: topik yang masih dipakai soal atau bab tidak bisa dihapus. */
export async function hapusTopik(adminId: string, id: string) {
  const t = await db.topik.findUnique({ where: { id }, include: { _count: { select: { soal: true, bab: true } } } });
  if (!t) return { ok: false as const, pesan: "Topik tidak ditemukan." };
  if (t._count.soal > 0) return { ok: false as const, pesan: `Masih dipakai ${t._count.soal} soal.` };
  if (t._count.bab > 0) return { ok: false as const, pesan: `Masih dipakai ${t._count.bab} bab.` };
  await db.topik.delete({ where: { id } });
  await catatAudit({ adminId, aksi: "HAPUS_TOPIK", entitas: "Topik", entitasId: id, data: { nama: t.nama } });
  return { ok: true as const };
}
