import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { BATAS_IMPOR, bacaXlsx, KOLOM_IMPOR, PESAN_BATAS_FILE, validasiBaris, type HasilBaris, type PetaTopik } from "@/lib/impor-soal";
import { galatRumusHtml, galatRumusTeks, rumusKeTeks } from "@/lib/rumus";
import { htmlKosong, sanitasiHtml, teksKeHtml } from "@/lib/sanitasi";
import { normalisasiOpsi, skemaSoal, SUBTES, type SubtesT } from "@/lib/soal";
import { PER_HALAMAN } from "@/lib/paginasi";

export const PESAN_DIPAKAI_TAYANG = "Soal dipakai di paket yang sedang tayang.";

export type FilterSoal = { q?: string; subtes?: string; topik?: string; status?: string; belumDipakai?: boolean; halaman?: number };

export async function daftarSoal(f: FilterSoal) {
  const where: Prisma.SoalWhereInput = {};
  if (f.q?.trim()) where.teks = { contains: f.q.trim(), mode: "insensitive" };
  if ((SUBTES as readonly string[]).includes(f.subtes ?? "")) where.subtes = f.subtes as SubtesT;
  if (f.topik) where.topikId = f.topik;
  if (f.status === "draf") where.status = "DRAF";
  if (f.status === "tayang") where.status = "TAYANG";
  if (f.belumDipakai) where.paket = { none: {} };
  const halaman = Math.max(1, f.halaman ?? 1);
  const [total, baris] = await Promise.all([
    db.soal.count({ where }),
    db.soal.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (halaman - 1) * PER_HALAMAN,
      take: PER_HALAMAN,
      include: { topik: { select: { nama: true } }, _count: { select: { paket: true } } },
    }),
  ]);
  return {
    total,
    baris: baris.map((s) => ({
      id: s.id,
      cuplikan: cuplikan(s.teks),
      subtes: s.subtes,
      topik: s.topik.nama,
      status: s.status,
      dipakai: s._count.paket,
      diperbarui: s.updatedAt,
    })),
  };
}

export function cuplikan(html: string, n = 80) {
  const t = rumusKeTeks(html).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n) + "…" : t;
}

/** Status pemakaian soal untuk aturan FR-KON-004. */
export async function statusPakai(soalId: number) {
  const [tayang, sesi, paket] = await Promise.all([
    db.paketSoal.count({ where: { soalId, paket: { status: "TAYANG" } } }),
    db.sesiTryout.count({ where: { paket: { soal: { some: { soalId } } } } }),
    db.paketSoal.count({ where: { soalId } }),
  ]);
  return { dipakaiPaketTayang: tayang > 0, pernahDipakaiSesi: sesi > 0, jumlahPaket: paket };
}

export async function ambilSoal(id: number) {
  const s = await db.soal.findUnique({ where: { id }, include: { opsi: { orderBy: { label: "asc" } }, topik: true } });
  if (!s) return null;
  return { ...s, pakai: await statusPakai(id) };
}

type Galat = { field: string; pesan: string };

/** Rumus LaTeX di teks soal, pembahasan, dan opsi (`$…$`) harus valid. */
export function galatRumusSoal(teks: string, pembahasan: string, opsi: { label: string; teks: string }[]): Galat[] {
  const galat: Galat[] = [];
  const t = galatRumusHtml(teks);
  if (t) galat.push({ field: "teks", pesan: t });
  const p = galatRumusHtml(pembahasan);
  if (p) galat.push({ field: "pembahasan", pesan: p });
  [...opsi].sort((a, b) => a.label.localeCompare(b.label)).forEach((o, i) => {
    const g = galatRumusTeks(o.teks);
    if (g) galat.push({ field: `opsi.${i}`, pesan: `Opsi ${o.label}: ${g}` });
  });
  return galat;
}

/** FR-KON-004: simpan soal sebagai Draf atau Tayang. */
export async function simpanSoal(adminId: string, id: number | null, input: unknown, tayangkan: boolean) {
  const p = skemaSoal.safeParse(input);
  const galat: Galat[] = [];
  if (!p.success) {
    for (const i of p.error.issues) galat.push({ field: i.path.join("."), pesan: i.message });
    return { ok: false as const, galat };
  }
  const v = p.data;
  const teks = sanitasiHtml(v.teks);
  const pembahasan = sanitasiHtml(v.pembahasan);
  if (htmlKosong(teks)) galat.push({ field: "teks", pesan: "Teks Soal wajib diisi." });
  if (htmlKosong(pembahasan)) galat.push({ field: "pembahasan", pesan: "Pembahasan wajib diisi." });
  galat.push(...galatRumusSoal(teks, pembahasan, v.opsi));
  const topik = await db.topik.findUnique({ where: { id: v.topikId } });
  if (!topik || topik.subtes !== v.subtes) galat.push({ field: "topikId", pesan: "Topik tidak sesuai subtes." });
  const opsi = normalisasiOpsi(v.subtes, v.opsi).map((o) => ({ ...o, gambar: o.gambar && /^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(o.gambar) ? o.gambar : null }));

  if (id !== null) {
    const lama = await db.soal.findUnique({ where: { id } });
    if (!lama) return { ok: false as const, galat: [{ field: "", pesan: "Soal tidak ditemukan." }] };
    const pakai = await statusPakai(id);
    if (!tayangkan && lama.status === "TAYANG" && pakai.dipakaiPaketTayang) galat.push({ field: "status", pesan: PESAN_DIPAKAI_TAYANG });
    if (lama.subtes !== v.subtes && pakai.jumlahPaket > 0) galat.push({ field: "subtes", pesan: "Subtes tidak bisa diubah karena soal sudah dipakai di paket." });
  }
  if (galat.length) return { ok: false as const, galat };

  const status = tayangkan ? "TAYANG" : "DRAF";
  const data = { subtes: v.subtes, topikId: v.topikId, teks, pembahasan, status } as const;
  const soal = await db.$transaction(async (tx) => {
    if (id === null) {
      return tx.soal.create({ data: { ...data, opsi: { create: opsi } } });
    }
    const s = await tx.soal.update({ where: { id }, data });
    for (const o of opsi) {
      await tx.opsiSoal.upsert({ where: { soalId_label: { soalId: id, label: o.label } }, create: { ...o, soalId: id }, update: o });
    }
    return s;
  });
  await catatAudit({ adminId, aksi: id === null ? "TAMBAH_SOAL" : "UBAH_SOAL", entitas: "Soal", entitasId: String(soal.id), data: { status } });
  return { ok: true as const, id: soal.id };
}

/** FR-KON-003: aksi massal Tayangkan / Jadikan Draf. */
export async function ubahStatusMassal(adminId: string, ids: number[], status: "TAYANG" | "DRAF") {
  let dilewati = 0;
  let target = ids;
  if (status === "DRAF") {
    const terkunci = await db.paketSoal.findMany({ where: { soalId: { in: ids }, paket: { status: "TAYANG" } }, select: { soalId: true } });
    const set = new Set(terkunci.map((t) => t.soalId));
    target = ids.filter((i) => !set.has(i));
    dilewati = ids.length - target.length;
  }
  const r = await db.soal.updateMany({ where: { id: { in: target } }, data: { status } });
  await catatAudit({ adminId, aksi: status === "TAYANG" ? "TAYANGKAN_SOAL_MASSAL" : "DRAFKAN_SOAL_MASSAL", entitas: "Soal", data: { ids: target } });
  return { ok: true as const, diubah: r.count, dilewati };
}

/** FR-KON-004: hapus hanya untuk soal yang belum pernah dipakai di sesi peserta. */
export async function hapusSoal(adminId: string, id: number) {
  const pakai = await statusPakai(id);
  if (pakai.pernahDipakaiSesi || pakai.dipakaiPaketTayang) return { ok: false as const, pesan: "Soal sudah dipakai dan tidak bisa dihapus." };
  await db.$transaction([db.paketSoal.deleteMany({ where: { soalId: id } }), db.soal.delete({ where: { id } })]);
  await catatAudit({ adminId, aksi: "HAPUS_SOAL", entitas: "Soal", entitasId: String(id) });
  return { ok: true as const };
}

// ───────────── FR-KON-002 Impor ─────────────

async function petaTopik(): Promise<PetaTopik> {
  const peta: PetaTopik = { TWK: new Map(), TIU: new Map(), TKP: new Map() };
  for (const t of await db.topik.findMany()) peta[t.subtes].set(t.nama.toLowerCase(), t.id);
  return peta;
}

export async function periksaFileImpor(nama: string, buffer: Buffer): Promise<{ ok: true; hasil: HasilBaris[] } | { ok: false; pesan: string }> {
  if (!nama.toLowerCase().endsWith(".xlsx") || buffer.length > BATAS_IMPOR.ukuranByte) return { ok: false, pesan: PESAN_BATAS_FILE };
  let rows;
  try {
    rows = await bacaXlsx(buffer, KOLOM_IMPOR);
  } catch {
    return { ok: false, pesan: PESAN_BATAS_FILE };
  }
  if (rows.length === 0 || rows.length > BATAS_IMPOR.baris) return { ok: false, pesan: PESAN_BATAS_FILE };
  const peta = await petaTopik();
  return { ok: true, hasil: rows.map((r) => validasiBaris(r.nilai, r.nomor, peta)) };
}

/** Hanya baris valid yang diimpor, semuanya sebagai Draf (RB-KON-001). */
export async function imporSoal(adminId: string, hasil: HasilBaris[]) {
  const valid = hasil.filter((h) => h.status === "Valid" && h.data);
  await db.$transaction(
    valid.map((h) =>
      db.soal.create({
        data: {
          subtes: h.data!.subtes,
          topikId: h.data!.topikId,
          teks: teksKeHtml(h.data!.soal),
          pembahasan: teksKeHtml(h.data!.pembahasan),
          status: "DRAF",
          opsi: { create: h.data!.opsi.map((o) => ({ ...o, teks: o.teks.trim() })) },
        },
      }),
    ),
  );
  await catatAudit({ adminId, aksi: "IMPOR_SOAL", entitas: "Soal", data: { jumlah: valid.length } });
  return { ok: true as const, jumlah: valid.length };
}
