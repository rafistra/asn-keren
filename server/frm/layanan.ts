// Cek Formasi (Bab 11 PRD).
import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { bacaXlsx } from "@/lib/impor-soal";
import { BATAS_FORMASI_BYTE, KOLOM_FORMASI, PESAN_FILE_FORMASI, validasiBarisFormasi, type HasilBarisFormasi } from "@/lib/impor-formasi";
import { PER_HALAMAN } from "@/components/pola/Paginasi";

export async function periodeAktif() {
  return db.periodeFormasi.findFirst({ where: { aktif: true } });
}

export type FilterFormasi = { q?: string; jenjang?: string; instansi?: string; provinsi?: string; jenis?: string; halaman?: number };

/** FR-FRM-001: pencarian formasi periode aktif. Kualifikasi dicari sebagian kata (index pg_trgm). */
export async function cariFormasi(f: FilterFormasi) {
  const periode = await periodeAktif();
  if (!periode) return { periode: null, total: 0, baris: [] };
  const where: Prisma.FormasiWhereInput = { periodeId: periode.id };
  const kata = f.q?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (kata.length) where.AND = kata.map((k) => ({ kualifikasi: { contains: k, mode: "insensitive" as const } }));
  if (f.jenjang) where.jenjang = f.jenjang;
  if (f.instansi) where.instansi = f.instansi;
  if (f.provinsi) where.provinsi = f.provinsi;
  if (f.jenis) where.jenisFormasi = f.jenis;
  const halaman = Math.max(1, f.halaman ?? 1);
  const [total, baris] = await Promise.all([
    db.formasi.count({ where }),
    db.formasi.findMany({ where, orderBy: [{ instansi: "asc" }, { jabatan: "asc" }], skip: (halaman - 1) * PER_HALAMAN, take: PER_HALAMAN }),
  ]);
  return { periode, total, baris };
}

/** Pilihan dropdown dari data periode aktif. */
export async function opsiFilterFormasi() {
  const periode = await periodeAktif();
  if (!periode) return { instansi: [], provinsi: [], jenis: [] };
  const ambil = async (kolom: "instansi" | "provinsi" | "jenisFormasi") =>
    (await db.formasi.findMany({ where: { periodeId: periode.id }, distinct: [kolom], select: { [kolom]: true }, orderBy: { [kolom]: "asc" } })).map(
      (x) => (x as Record<string, string>)[kolom],
    );
  const [instansi, provinsi, jenis] = await Promise.all([ambil("instansi"), ambil("provinsi"), ambil("jenisFormasi")]);
  return { instansi, provinsi, jenis };
}

// ───────────── FR-FRM-002 Admin ─────────────

export async function daftarPeriode() {
  const p = await db.periodeFormasi.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { formasi: true } } } });
  return p.map(({ _count, ...x }) => ({ ...x, jumlahBaris: _count.formasi }));
}

export const skemaPeriode = z.object({
  nama: z.string().trim().min(1, "Nama Periode wajib diisi.").max(80),
  sumberUrl: z.string().trim().url("Tautan Sumber Resmi harus berupa URL.").refine((v) => /^https?:\/\//.test(v), "Tautan Sumber Resmi harus berupa URL."),
});

export async function buatPeriode(adminId: string, input: unknown) {
  const p = skemaPeriode.safeParse(input);
  if (!p.success) return { ok: false as const, field: String(p.error.issues[0].path[0]), pesan: p.error.issues[0].message };
  const r = await db.periodeFormasi.create({ data: p.data });
  await catatAudit({ adminId, aksi: "BUAT_PERIODE_FORMASI", entitas: "PeriodeFormasi", entitasId: r.id, data: p.data });
  return { ok: true as const, id: r.id };
}

/** "Jadikan Aktif" langsung mengganti data di /formasi. */
export async function aktifkanPeriode(adminId: string, id: string) {
  await db.$transaction([db.periodeFormasi.updateMany({ where: { aktif: true }, data: { aktif: false } }), db.periodeFormasi.update({ where: { id }, data: { aktif: true } })]);
  await catatAudit({ adminId, aksi: "AKTIFKAN_PERIODE_FORMASI", entitas: "PeriodeFormasi", entitasId: id });
  return { ok: true as const };
}

export async function periksaFileFormasi(nama: string, buffer: Buffer): Promise<{ ok: true; hasil: HasilBarisFormasi[] } | { ok: false; pesan: string }> {
  if (!nama.toLowerCase().endsWith(".xlsx") || buffer.length > BATAS_FORMASI_BYTE) return { ok: false, pesan: PESAN_FILE_FORMASI };
  try {
    const rows = await bacaXlsx(buffer, KOLOM_FORMASI);
    if (rows.length === 0) return { ok: false, pesan: PESAN_FILE_FORMASI };
    return { ok: true, hasil: rows.map((r) => validasiBarisFormasi(r.nilai, r.nomor)) };
  } catch {
    return { ok: false, pesan: PESAN_FILE_FORMASI };
  }
}

/**
 * Impor baris valid. Impor ke periode yang sudah berisi data mengganti seluruh data periode itu,
 * hanya bila `ganti` dikonfirmasi (dialog "Ganti data formasi periode ini?").
 */
export async function imporFormasi(adminId: string, periodeId: string, hasil: HasilBarisFormasi[], ganti: boolean) {
  const periode = await db.periodeFormasi.findUnique({ where: { id: periodeId }, include: { _count: { select: { formasi: true } } } });
  if (!periode) return { ok: false as const, pesan: "Periode tidak ditemukan." };
  if (periode._count.formasi > 0 && !ganti) return { ok: false as const, perluKonfirmasi: true, pesan: "Ganti data formasi periode ini?" };
  const valid = hasil.filter((h) => h.status === "Valid" && h.data).map((h) => ({ ...h.data!, periodeId }));
  await db.$transaction(
    async (tx) => {
      await tx.formasi.deleteMany({ where: { periodeId } });
      for (let i = 0; i < valid.length; i += 2000) await tx.formasi.createMany({ data: valid.slice(i, i + 2000) });
      await tx.periodeFormasi.update({ where: { id: periodeId }, data: { imporAt: new Date() } });
    },
    { timeout: 120_000 },
  );
  await catatAudit({ adminId, aksi: "IMPOR_FORMASI", entitas: "PeriodeFormasi", entitasId: periodeId, data: { jumlah: valid.length, ganti } });
  return { ok: true as const, jumlah: valid.length };
}
