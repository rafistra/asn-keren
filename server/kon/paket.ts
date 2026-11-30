import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { SUBTES, type SubtesT } from "@/lib/soal";
import { cuplikan } from "./soal";

export async function daftarPaketAdmin() {
  const p = await db.paketTryout.findMany({
    orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
    include: { aturanCat: { select: { nama: true } }, _count: { select: { soal: true, sesi: true } } },
  });
  return p.map((x) => ({
    id: x.id,
    nama: x.nama,
    jenis: x.jenis,
    aturan: x.aturanCat.nama,
    jumlahSoal: x._count.soal,
    status: x.status,
    urutan: x.urutan,
    jumlahSesi: x._count.sesi,
  }));
}

export async function ambilPaketAdmin(id: string) {
  const p = await db.paketTryout.findUnique({
    where: { id },
    include: {
      aturanCat: true,
      soal: { orderBy: { urutan: "asc" }, include: { soal: { select: { id: true, subtes: true, teks: true, status: true, topik: { select: { nama: true } } } } } },
    },
  });
  if (!p) return null;
  return {
    ...p,
    soal: p.soal.map((s) => ({
      soalId: s.soalId,
      subtes: s.soal.subtes,
      cuplikan: cuplikan(s.soal.teks),
      topik: s.soal.topik.nama,
      status: s.soal.status,
      contohPembahasan: s.contohPembahasan,
    })),
  };
}

export const skemaPaket = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi.").max(80, "Nama maksimal 80 karakter."),
  jenis: z.enum(["GRATIS", "PREMIUM"]),
  aturanCatId: z.string().min(1, "Versi Aturan CAT wajib dipilih."),
  soal: z.array(z.object({ soalId: z.number().int(), contohPembahasan: z.boolean().optional() })),
});

/** Urutan soal paket: semua TWK, lalu TIU, lalu TKP, mengikuti urutan di dalam subtesnya (FR-TRY-003). */
function urutkanPerSubtes<T extends { subtes: SubtesT }>(arr: T[]) {
  return SUBTES.flatMap((s) => arr.filter((a) => a.subtes === s));
}

/** FR-KON-005: simpan paket (komposisi hanya bisa diubah saat Draf). */
export async function simpanPaket(adminId: string, id: string | null, input: unknown) {
  const p = skemaPaket.safeParse(input);
  if (!p.success) return { ok: false as const, pesan: p.error.issues[0].message };
  const v = p.data;
  if (!(await db.aturanCat.findUnique({ where: { id: v.aturanCatId } }))) return { ok: false as const, pesan: "Versi Aturan CAT tidak ditemukan." };

  if (id) {
    const lama = await db.paketTryout.findUnique({ where: { id } });
    if (!lama) return { ok: false as const, pesan: "Paket tidak ditemukan." };
    if (lama.status === "TAYANG") {
      // Paket Tayang hanya boleh ganti nama; komposisi lewat "Duplikat Paket".
      await db.paketTryout.update({ where: { id }, data: { nama: v.nama } });
      await catatAudit({ adminId, aksi: "UBAH_NAMA_PAKET", entitas: "PaketTryout", entitasId: id, data: { nama: v.nama } });
      return { ok: true as const, id };
    }
  }

  const ids = [...new Set(v.soal.map((s) => s.soalId))];
  const soalDb = await db.soal.findMany({ where: { id: { in: ids } }, select: { id: true, subtes: true, status: true } });
  if (soalDb.length !== ids.length) return { ok: false as const, pesan: "Ada soal yang tidak ditemukan." };
  if (soalDb.some((s) => s.status !== "TAYANG")) return { ok: false as const, pesan: "Paket hanya boleh berisi soal Tayang." };
  const subtesOf = new Map(soalDb.map((s) => [s.id, s.subtes]));
  const contoh = new Map(v.soal.map((s) => [s.soalId, Boolean(s.contohPembahasan)]));
  const urut = urutkanPerSubtes(ids.map((soalId) => ({ soalId, subtes: subtesOf.get(soalId)! })));
  const baris = urut.map((s, i) => ({ soalId: s.soalId, urutan: i + 1, contohPembahasan: v.jenis === "GRATIS" && contoh.get(s.soalId) === true }));

  const hasil = await db.$transaction(async (tx) => {
    if (id) {
      await tx.paketSoal.deleteMany({ where: { paketId: id } });
      return tx.paketTryout.update({ where: { id }, data: { nama: v.nama, jenis: v.jenis, aturanCatId: v.aturanCatId, soal: { create: baris } } });
    }
    const max = await tx.paketTryout.aggregate({ _max: { urutan: true } });
    return tx.paketTryout.create({
      data: { nama: v.nama, jenis: v.jenis, aturanCatId: v.aturanCatId, urutan: (max._max.urutan ?? 0) + 1, soal: { create: baris } },
    });
  });
  await catatAudit({ adminId, aksi: id ? "UBAH_PAKET" : "TAMBAH_PAKET", entitas: "PaketTryout", entitasId: hasil.id, data: { jumlahSoal: baris.length } });
  return { ok: true as const, id: hasil.id };
}

/** FR-KON-005 / RB-KON-002: daftar kekurangan sebelum paket bisa ditayangkan. */
export async function syaratTayang(id: string) {
  const p = await db.paketTryout.findUnique({
    where: { id },
    include: { aturanCat: true, soal: { include: { soal: { select: { id: true, subtes: true, status: true } } } } },
  });
  if (!p) return { lengkap: false, syarat: [{ label: "Paket tidak ditemukan", terpenuhi: false }] };
  const target: Record<SubtesT, number> = { TWK: p.aturanCat.jumlahTwk, TIU: p.aturanCat.jumlahTiu, TKP: p.aturanCat.jumlahTkp };
  const syarat = SUBTES.map((s) => {
    const n = p.soal.filter((x) => x.soal.subtes === s).length;
    return { label: `${s} ${n}/${target[s]} soal`, terpenuhi: n === target[s] };
  });
  const draf = p.soal.filter((x) => x.soal.status !== "TAYANG").map((x) => x.soal.id);
  syarat.push({ label: draf.length ? `Soal masih Draf: #${draf.join(", #")}` : "Semua soal berstatus Tayang", terpenuhi: draf.length === 0 });
  return { lengkap: syarat.every((x) => x.terpenuhi), syarat };
}

export async function tayangkanPaket(adminId: string, id: string) {
  const s = await syaratTayang(id);
  if (!s.lengkap) return { ok: false as const, pesan: "Paket belum memenuhi syarat tayang." };
  await db.paketTryout.update({ where: { id }, data: { status: "TAYANG" } });
  await catatAudit({ adminId, aksi: "TAYANGKAN_PAKET", entitas: "PaketTryout", entitasId: id });
  return { ok: true as const };
}

/** Paket ditarik ke Draf: sesi berjalan tetap bisa diselesaikan, paket hilang dari /tryout. */
export async function tarikPaket(adminId: string, id: string) {
  await db.paketTryout.update({ where: { id }, data: { status: "DRAF" } });
  await catatAudit({ adminId, aksi: "TARIK_PAKET", entitas: "PaketTryout", entitasId: id });
  return { ok: true as const };
}

export async function duplikatPaket(adminId: string, id: string) {
  const p = await db.paketTryout.findUnique({ where: { id }, include: { soal: true } });
  if (!p) return { ok: false as const, pesan: "Paket tidak ditemukan." };
  const max = await db.paketTryout.aggregate({ _max: { urutan: true } });
  const baru = await db.paketTryout.create({
    data: {
      nama: `Salinan ${p.nama}`.slice(0, 80),
      jenis: p.jenis,
      aturanCatId: p.aturanCatId,
      status: "DRAF",
      urutan: (max._max.urutan ?? 0) + 1,
      soal: { create: p.soal.map((s) => ({ soalId: s.soalId, urutan: s.urutan, contohPembahasan: s.contohPembahasan })) },
    },
  });
  await catatAudit({ adminId, aksi: "DUPLIKAT_PAKET", entitas: "PaketTryout", entitasId: baru.id, data: { dari: id } });
  return { ok: true as const, id: baru.id };
}

export async function urutkanPaket(adminId: string, ids: string[]) {
  await db.$transaction(ids.map((id, i) => db.paketTryout.update({ where: { id }, data: { urutan: i + 1 } })));
  await catatAudit({ adminId, aksi: "URUTKAN_PAKET", entitas: "PaketTryout", data: { ids } });
  return { ok: true as const };
}

export async function hapusPaketDraf(adminId: string, id: string) {
  const p = await db.paketTryout.findUnique({ where: { id }, include: { _count: { select: { sesi: true } } } });
  if (!p || p.status === "TAYANG" || p._count.sesi > 0) return { ok: false as const, pesan: "Paket tidak bisa dihapus." };
  await db.paketTryout.delete({ where: { id } });
  await catatAudit({ adminId, aksi: "HAPUS_PAKET", entitas: "PaketTryout", entitasId: id });
  return { ok: true as const };
}

/** Pemilih soal Tayang untuk dialog "Tambah Soal". */
export async function cariSoalTayang(subtes: SubtesT, q: string, topikId?: string) {
  const s = await db.soal.findMany({
    where: { subtes, status: "TAYANG", ...(topikId ? { topikId } : {}), ...(q ? { teks: { contains: q, mode: "insensitive" } } : {}) },
    orderBy: { id: "desc" },
    take: 50,
    include: { topik: { select: { nama: true } } },
  });
  return s.map((x) => ({ soalId: x.id, subtes: x.subtes, cuplikan: cuplikan(x.teks), topik: x.topik.nama, status: x.status, contohPembahasan: false }));
}
