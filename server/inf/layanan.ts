// Info Rekrutmen (Bab 10 PRD).
import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { galatRumusHtml } from "@/lib/rumus";
import type { Prisma } from "@/lib/generated/prisma/client";
import { htmlKosong, sanitasiHtml } from "@/lib/sanitasi";
import { PER_HALAMAN } from "@/lib/paginasi";

export const KATEGORI = { PENGUMUMAN: "Pengumuman", JADWAL: "Jadwal", TIPS: "Tips" } as const;
export type Kategori = keyof typeof KATEGORI;

/** FR-BRD-001: 3 info Tayang terbaru untuk Beranda. */
export async function infoTerbaru(n = 3) {
  return db.infoRekrutmen.findMany({ where: { status: "TAYANG" }, orderBy: { terbitAt: "desc" }, take: n });
}

/** FR-INF-001: daftar info Tayang dengan filter kategori dan paginasi. */
export async function daftarInfo(kategori: Kategori | undefined, halaman = 1) {
  const where: Prisma.InfoRekrutmenWhereInput = { status: "TAYANG", ...(kategori ? { kategori } : {}) };
  const [total, baris] = await Promise.all([
    db.infoRekrutmen.count({ where }),
    db.infoRekrutmen.findMany({ where, orderBy: { terbitAt: "desc" }, skip: (Math.max(1, halaman) - 1) * PER_HALAMAN, take: PER_HALAMAN }),
  ]);
  return { total, baris };
}

/** FR-INF-001: blok "Jadwal Terdekat": kategori Jadwal dengan Tanggal Acara di masa depan, maks. 3. */
export async function jadwalTerdekat(sekarang = new Date()) {
  return db.infoRekrutmen.findMany({
    where: { status: "TAYANG", kategori: "JADWAL", tanggalAcara: { gte: sekarang } },
    orderBy: { tanggalAcara: "asc" },
    take: 3,
  });
}

/** FR-INF-002: slug tidak ditemukan atau masih Draf → null (404). */
export async function detailInfo(slug: string) {
  return db.infoRekrutmen.findFirst({ where: { slug, status: "TAYANG" } });
}

// ───────────── FR-INF-003 Kelola ─────────────

export async function daftarInfoAdmin(f: { q?: string; kategori?: string; status?: string; halaman?: number }) {
  const where: Prisma.InfoRekrutmenWhereInput = {};
  if (f.q?.trim()) where.judul = { contains: f.q.trim(), mode: "insensitive" };
  if (f.kategori && f.kategori in KATEGORI) where.kategori = f.kategori as Kategori;
  if (f.status === "draf") where.status = "DRAF";
  if (f.status === "tayang") where.status = "TAYANG";
  const halaman = Math.max(1, f.halaman ?? 1);
  const [total, baris] = await Promise.all([
    db.infoRekrutmen.count({ where }),
    db.infoRekrutmen.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (halaman - 1) * PER_HALAMAN, take: PER_HALAMAN }),
  ]);
  return { total, baris };
}

export const skemaInfo = z
  .object({
    judul: z.string().trim().min(1, "Judul wajib diisi.").max(120, "Judul maksimal 120 karakter."),
    slug: z.string().trim().min(1, "Slug wajib diisi.").max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung."),
    kategori: z.enum(["PENGUMUMAN", "JADWAL", "TIPS"], { error: "Kategori wajib dipilih." }),
    ringkasan: z.string().trim().min(1, "Ringkasan wajib diisi.").max(160, "Ringkasan maksimal 160 karakter."),
    isi: z.string(),
    sumberUrl: z.string().trim().url("Tautan Sumber Resmi harus berupa URL.").refine((v) => /^https?:\/\//.test(v), "Tautan Sumber Resmi harus berupa URL."),
    tanggalAcara: z.string().optional().nullable(),
    sampul: z.string().regex(/^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp)$/).optional().nullable().or(z.literal("")),
  })
  .superRefine((v, ctx) => {
    if (v.kategori === "JADWAL" && !v.tanggalAcara) ctx.addIssue({ code: "custom", path: ["tanggalAcara"], message: "Tanggal Acara wajib diisi untuk kategori Jadwal." });
  });

export const PESAN_SLUG_INFO = "Slug sudah dipakai info lain.";

/** Tanggal "YYYY-MM-DD" diartikan sebagai tanggal WITA, disimpan pukul 00.00 WITA. */
function tanggalWitaDariIso(s: string) {
  return new Date(`${s}T00:00:00+08:00`);
}

export async function simpanInfo(adminId: string, id: string | null, input: unknown, tayangkan: boolean, sekarang = new Date()) {
  const p = skemaInfo.safeParse(input);
  if (!p.success) return { ok: false as const, field: String(p.error.issues[0].path[0]), pesan: p.error.issues[0].message };
  const v = p.data;
  const isi = sanitasiHtml(v.isi);
  if (htmlKosong(isi)) return { ok: false as const, field: "isi", pesan: "Isi wajib diisi." };
  const rumus = galatRumusHtml(isi);
  if (rumus) return { ok: false as const, field: "isi", pesan: rumus };
  if (await db.infoRekrutmen.findFirst({ where: { slug: v.slug, ...(id ? { id: { not: id } } : {}) } })) return { ok: false as const, field: "slug", pesan: PESAN_SLUG_INFO };
  const lama = id ? await db.infoRekrutmen.findUnique({ where: { id } }) : null;
  if (id && !lama) return { ok: false as const, field: "", pesan: "Info tidak ditemukan." };
  const data = {
    judul: v.judul,
    slug: v.slug,
    kategori: v.kategori,
    ringkasan: v.ringkasan,
    isi,
    sumberUrl: v.sumberUrl,
    tanggalAcara: v.kategori === "JADWAL" && v.tanggalAcara ? tanggalWitaDariIso(v.tanggalAcara) : null,
    sampul: v.sampul || null,
    status: tayangkan ? ("TAYANG" as const) : ("DRAF" as const),
    // Tanggal Terbit terisi saat pertama kali ditayangkan (FR-INF-003).
    terbitAt: lama?.terbitAt ?? (tayangkan ? sekarang : null),
  };
  const r = id ? await db.infoRekrutmen.update({ where: { id }, data }) : await db.infoRekrutmen.create({ data });
  await catatAudit({ adminId, aksi: id ? "UBAH_INFO" : "TAMBAH_INFO", entitas: "InfoRekrutmen", entitasId: r.id, data: { status: data.status } });
  return { ok: true as const, id: r.id };
}

export async function hapusInfo(adminId: string, id: string) {
  await db.infoRekrutmen.delete({ where: { id } });
  await catatAudit({ adminId, aksi: "HAPUS_INFO", entitas: "InfoRekrutmen", entitasId: id });
  return { ok: true as const };
}
