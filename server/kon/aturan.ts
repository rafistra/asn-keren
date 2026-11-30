import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";

export async function daftarAturan() {
  const a = await db.aturanCat.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { paket: true } } } });
  return a.map(({ _count, ...x }) => ({ ...x, jumlahPaket: _count.paket }));
}

export async function aturanAktif() {
  return db.aturanCat.findFirst({ where: { aktif: true } });
}

const angka = (label: string, min = 0) => z.coerce.number({ error: `${label} wajib angka.` }).int(`${label} harus bilangan bulat.`).min(min, `${label} minimal ${min}.`);

export const skemaAturan = z.object({
  nama: z.string().trim().min(1, "Nama Versi wajib diisi.").max(60),
  dasarKetentuan: z.string().trim().min(1, "Dasar ketentuan wajib diisi.").max(160),
  jumlahTwk: angka("Jumlah soal TWK", 1),
  jumlahTiu: angka("Jumlah soal TIU", 1),
  jumlahTkp: angka("Jumlah soal TKP", 1),
  durasiMenit: angka("Durasi", 1),
  nilaiBenar: angka("Nilai benar"),
  nilaiSalah: z.coerce.number().int("Nilai salah harus bilangan bulat."),
  pgTwk: angka("Passing grade TWK"),
  pgTiu: angka("Passing grade TIU"),
  pgTkp: angka("Passing grade TKP"),
});

/** FR-KON-006: "Buat Versi Baru" menyalin versi aktif sebagai titik awal. */
export async function buatVersiBaru(adminId: string) {
  const dasar = (await aturanAktif()) ?? (await db.aturanCat.findFirst({ orderBy: { createdAt: "desc" } }));
  if (!dasar) return { ok: false as const, pesan: "Belum ada versi untuk disalin." };
  const { id: _id, createdAt: _c, aktif: _a, ...isi } = dasar;
  const baru = await db.aturanCat.create({ data: { ...isi, nama: `${dasar.nama} (versi baru)`, aktif: false } });
  await catatAudit({ adminId, aksi: "BUAT_VERSI_ATURAN", entitas: "AturanCat", entitasId: baru.id, data: { dari: dasar.id } });
  return { ok: true as const, id: baru.id };
}

/** RB-KON-004: versi yang sudah dipakai paket tidak bisa diedit. */
export async function simpanAturan(adminId: string, id: string, input: unknown) {
  const a = await db.aturanCat.findUnique({ where: { id }, include: { _count: { select: { paket: true } } } });
  if (!a) return { ok: false as const, pesan: "Versi tidak ditemukan." };
  if (a._count.paket > 0) return { ok: false as const, pesan: `Dipakai ${a._count.paket} paket. Buat versi baru untuk mengubah.` };
  const p = skemaAturan.safeParse(input);
  if (!p.success) return { ok: false as const, pesan: p.error.issues[0].message };
  await db.aturanCat.update({ where: { id }, data: p.data });
  await catatAudit({ adminId, aksi: "UBAH_ATURAN", entitas: "AturanCat", entitasId: id, data: p.data });
  return { ok: true as const };
}

/** FR-KON-006: satu versi aktif sebagai default paket baru; paket lama tidak berubah. */
export async function jadikanAktif(adminId: string, id: string) {
  const a = await db.aturanCat.findUnique({ where: { id } });
  if (!a) return { ok: false as const, pesan: "Versi tidak ditemukan." };
  await db.$transaction([db.aturanCat.updateMany({ where: { aktif: true }, data: { aktif: false } }), db.aturanCat.update({ where: { id }, data: { aktif: true } })]);
  await catatAudit({ adminId, aksi: "AKTIFKAN_ATURAN", entitas: "AturanCat", entitasId: id });
  return { ok: true as const };
}
