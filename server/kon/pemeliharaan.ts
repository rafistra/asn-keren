import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { dalamMasaBeku, menghalangiMulai, tampilkanBanner } from "@/lib/pemeliharaan";

export const PESAN_MASA_BEKU = "Jadwal ini berada di masa beku SKD. Lanjutkan hanya untuk perbaikan darurat.";

export const skemaPemeliharaan = z.object({
  mulai: z.coerce.date({ error: "Waktu mulai wajib diisi." }),
  durasiMenit: z.coerce.number().int().min(15, "Durasi 15–120 menit.").max(120, "Durasi 15–120 menit."),
  keterangan: z.string().trim().min(1, "Keterangan wajib diisi.").max(160, "Keterangan maksimal 160 karakter."),
  paksa: z.boolean().optional(),
});

export async function jadwalkanPemeliharaan(adminId: string, input: unknown, sekarang = new Date()) {
  const p = skemaPemeliharaan.safeParse(input);
  if (!p.success) return { ok: false as const, pesan: p.error.issues[0].message };
  const v = p.data;
  if (v.mulai <= sekarang) return { ok: false as const, pesan: "Waktu mulai harus di masa depan." };
  if (dalamMasaBeku(v.mulai, v.durasiMenit) && !v.paksa) return { ok: false as const, masaBeku: true, pesan: PESAN_MASA_BEKU };
  const j = await db.pemeliharaan.create({ data: { mulai: v.mulai, durasiMenit: v.durasiMenit, keterangan: v.keterangan } });
  bersihkanCachePemeliharaan();
  await catatAudit({ adminId, aksi: "JADWALKAN_PEMELIHARAAN", entitas: "Pemeliharaan", entitasId: j.id, data: { mulai: v.mulai.toISOString(), durasiMenit: v.durasiMenit, paksa: Boolean(v.paksa) } });
  return { ok: true as const, id: j.id };
}

export async function batalkanPemeliharaan(adminId: string, id: string) {
  await db.pemeliharaan.update({ where: { id }, data: { dibatalkan: true } });
  bersihkanCachePemeliharaan();
  await catatAudit({ adminId, aksi: "BATALKAN_PEMELIHARAAN", entitas: "Pemeliharaan", entitasId: id });
  return { ok: true as const };
}

// Banner dibaca di setiap halaman; data jadwal di-cache singkat di memori proses.
let cache: { waktu: number; data: Awaited<ReturnType<typeof db.pemeliharaan.findMany>> } | null = null;
const CACHE_MS = 30_000;
export function bersihkanCachePemeliharaan() {
  cache = null;
}

/** Jadwal yang belum selesai dan tidak dibatalkan, terdekat lebih dulu. */
export async function jadwalMendatang(sekarang = new Date()) {
  if (!cache || Date.now() - cache.waktu > CACHE_MS) {
    const data = await db.pemeliharaan.findMany({
      where: { dibatalkan: false, mulai: { gt: new Date(Date.now() - 24 * 60 * 60_000) } },
      orderBy: { mulai: "asc" },
    });
    cache = { waktu: Date.now(), data };
  }
  return cache.data.filter((p) => p.mulai.getTime() + p.durasiMenit * 60_000 > sekarang.getTime());
}

export async function bannerAktif(sekarang = new Date()) {
  return (await jadwalMendatang(sekarang)).find((p) => tampilkanBanner(p, sekarang)) ?? null;
}

export async function pemeliharaanPenghalang(durasiTryoutMenit: number, sekarang = new Date()) {
  return (await jadwalMendatang(sekarang)).find((p) => menghalangiMulai(p, durasiTryoutMenit, sekarang)) ?? null;
}
