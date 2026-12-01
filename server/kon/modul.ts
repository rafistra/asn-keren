import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { galatRumusHtml } from "@/lib/rumus";
import { hitungKata, htmlKosong, sanitasiHtml } from "@/lib/sanitasi";
import { SUBTES, type SubtesT } from "@/lib/soal";

export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

/** FR-KON-007: estimasi waktu baca 200 kata per menit. */
export function estimasiMenit(html: string) {
  return Math.max(1, Math.ceil(hitungKata(html) / 200));
}

export async function daftarBabAdmin(subtes: SubtesT, status?: string) {
  const b = await db.babModul.findMany({
    where: { subtes, ...(status === "draf" ? { status: "DRAF" } : status === "tayang" ? { status: "TAYANG" } : {}) },
    orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
    include: { topik: { select: { nama: true } } },
  });
  return b.map((x) => ({ id: x.id, judul: x.judul, slug: x.slug, topik: x.topik.nama, status: x.status, urutan: x.urutan, diperbarui: x.updatedAt }));
}

export const skemaBab = z.object({
  subtes: z.enum(SUBTES, { error: "Subtes wajib dipilih." }),
  topikId: z.string().min(1, "Topik wajib dipilih."),
  judul: z.string().trim().min(1, "Judul wajib diisi.").max(100, "Judul maksimal 100 karakter."),
  slug: z.string().trim().min(1, "Slug wajib diisi.").max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung."),
  ringkasan: z.string().trim().min(1, "Ringkasan wajib diisi.").max(160, "Ringkasan maksimal 160 karakter."),
  isi: z.string(),
});

export const PESAN_SLUG_BENTROK = "Slug sudah dipakai bab lain.";

export async function simpanBab(adminId: string, id: string | null, input: unknown, tayangkan: boolean) {
  const p = skemaBab.safeParse(input);
  if (!p.success) return { ok: false as const, field: String(p.error.issues[0].path[0]), pesan: p.error.issues[0].message };
  const v = p.data;
  const isi = sanitasiHtml(v.isi);
  if (htmlKosong(isi)) return { ok: false as const, field: "isi", pesan: "Isi wajib diisi." };
  const rumus = galatRumusHtml(isi);
  if (rumus) return { ok: false as const, field: "isi", pesan: rumus };
  const topik = await db.topik.findUnique({ where: { id: v.topikId } });
  if (!topik || topik.subtes !== v.subtes) return { ok: false as const, field: "topikId", pesan: "Topik tidak sesuai subtes." };
  const bentrok = await db.babModul.findFirst({ where: { slug: v.slug, ...(id ? { id: { not: id } } : {}) } });
  if (bentrok) return { ok: false as const, field: "slug", pesan: PESAN_SLUG_BENTROK };
  const data = { ...v, isi, estimasiMenit: estimasiMenit(isi), status: tayangkan ? ("TAYANG" as const) : ("DRAF" as const) };
  let babId = id;
  if (id) {
    await db.babModul.update({ where: { id }, data });
  } else {
    const max = await db.babModul.aggregate({ where: { subtes: v.subtes }, _max: { urutan: true } });
    babId = (await db.babModul.create({ data: { ...data, urutan: (max._max.urutan ?? 0) + 1 } })).id;
  }
  await catatAudit({ adminId, aksi: id ? "UBAH_BAB" : "TAMBAH_BAB", entitas: "BabModul", entitasId: babId, data: { status: data.status } });
  return { ok: true as const, id: babId! };
}

export async function tarikBab(adminId: string, id: string) {
  await db.babModul.update({ where: { id }, data: { status: "DRAF" } });
  await catatAudit({ adminId, aksi: "TARIK_BAB", entitas: "BabModul", entitasId: id });
  return { ok: true as const };
}

export async function urutkanBab(adminId: string, ids: string[]) {
  await db.$transaction(ids.map((id, i) => db.babModul.update({ where: { id }, data: { urutan: i + 1 } })));
  await catatAudit({ adminId, aksi: "URUTKAN_BAB", entitas: "BabModul", data: { ids } });
  return { ok: true as const };
}
