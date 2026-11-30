// Paket & Aktivasi (Bab 8 PRD).
import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { catatPercobaan, terkenaBatas } from "@/lib/batas";
import { db } from "@/lib/db";
import { emailPengingatMasaAktif, kirimEmail } from "@/lib/email";
import { env } from "@/lib/env";
import type { Prisma } from "@/lib/generated/prisma/client";
import { parseLynkPayload, signatureValid } from "@/lib/lynk";
import { dariWita, formatTanggal, hitungMasaAktifBaru, isPremium, kurangiMasaAktif, sisaHari, tanggalWita } from "@/lib/waktu";
import { PER_HALAMAN } from "@/components/pola/Paginasi";
import { PENGATURAN_AWAL } from "@/prisma/seed-konten";

export const PESAN_PKT = {
  belumDiterima: "Nomor transaksi belum kami terima. Jika Anda baru saja membayar, tunggu 5 menit lalu coba lagi.",
  sudahDiklaim: "Nomor transaksi ini sudah diklaim. Jika ini pembelian Anda, hubungi kami di email bantuan.",
  nominalKurang: "Nominal transaksi tidak sesuai harga paket. Hubungi kami di email bantuan.",
  terlaluBanyak: "Terlalu banyak percobaan. Coba lagi dalam 1 jam.",
  belumVerifikasi: "Verifikasi email Anda untuk melanjutkan.",
  emailTidakAda: "Akun dengan email ini tidak ditemukan.",
  berhasil: (sampai: Date) => `Paket Premium aktif s.d. ${formatTanggal(sampai)}.`,
} as const;

// ───────────── FR-PKT-008 Pengaturan ─────────────

export async function ambilPengaturan() {
  return (await db.pengaturanPaket.findUnique({ where: { id: 1 } })) ?? { id: 1, ...PENGATURAN_AWAL, updatedAt: new Date() };
}

export const skemaPengaturan = z.object({
  harga: z.coerce.number({ error: "Harga wajib diisi." }).int("Harga harus bilangan bulat.").positive("Harga harus lebih dari 0."),
  urlProdukLynk: z
    .string()
    .trim()
    .url("URL tidak valid.")
    .refine((v) => v.startsWith("https://lynk.id/"), "URL Produk Lynk.id harus diawali https://lynk.id/"),
});

export async function simpanPengaturan(adminId: string, input: unknown) {
  const p = skemaPengaturan.safeParse(input);
  if (!p.success) return { ok: false as const, field: String(p.error.issues[0].path[0]), pesan: p.error.issues[0].message };
  await db.pengaturanPaket.upsert({ where: { id: 1 }, create: { id: 1, ...p.data }, update: p.data });
  await catatAudit({ adminId, aksi: "UBAH_PENGATURAN_PAKET", entitas: "PengaturanPaket", entitasId: "1", data: p.data });
  return { ok: true as const };
}

// ───────────── FR-PKT-003 Webhook ─────────────

/**
 * Catat transaksi berhasil dari Lynk.id. Tidak pernah mengaktifkan Premium (RB-PKT-003).
 * Idempoten berdasarkan message_id; payload mentah disimpan apa adanya.
 */
export async function terimaWebhook(rawBody: string, signature: string | null): Promise<{ status: number; body: Record<string, string> }> {
  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    console.warn("[lynk] payload bukan JSON yang valid");
    return { status: 400, body: { status: "payload tidak valid" } };
  }
  const t = parseLynkPayload(payload);
  if (!t) {
    console.warn("[lynk] payload tidak dikenali", rawBody.slice(0, 500));
    return { status: 400, body: { status: "payload tidak dikenali" } };
  }
  if (!signatureValid(signature, t, env.LYNK_MERCHANT_KEY)) {
    console.warn("[lynk] signature tidak cocok", { refId: t.refId, messageId: t.messageId });
    return { status: 401, body: { status: "signature tidak valid" } };
  }
  const r = await db.transaksiLynk.createMany({
    data: [{ refId: t.refId, messageId: t.messageId, nominal: t.nominal, payload: payload as Prisma.InputJsonValue }],
    skipDuplicates: true,
  });
  return { status: 200, body: { status: r.count ? "dicatat" : "sudah tercatat" } };
}

// ───────────── FR-PKT-004 / FR-PKT-007 Klaim ─────────────

export type HasilKlaim = { ok: true; premiumSampai: Date; pesan: string } | { ok: false; pesan: string; terkunci?: boolean };

/**
 * Klaim nomor transaksi dalam satu transaksi basis data dengan penguncian baris (CLAUDE.md §8 no. 7).
 * - Satu refId hanya bisa diklaim sekali (RB-PKT-001).
 * - Setiap klaim menambah tepat 12 bulan (RB-PKT-002).
 */
export async function klaimTransaksi(
  userId: string,
  nomor: string,
  opsi: { adminId?: string; sekarang?: Date } = {},
): Promise<HasilKlaim> {
  const sekarang = opsi.sekarang ?? new Date();
  const refId = nomor.trim();
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== "PESERTA" || user.dihapusAt) return { ok: false, pesan: PESAN_PKT.emailTidakAda };
  if (!opsi.adminId) {
    if (!user.emailVerified) return { ok: false, pesan: PESAN_PKT.belumVerifikasi };
    if (await terkenaBatas("KLAIM", userId, sekarang)) return { ok: false, pesan: PESAN_PKT.terlaluBanyak, terkunci: true };
  }
  const { harga } = await ambilPengaturan();

  const hasil = await db.$transaction(async (tx): Promise<HasilKlaim> => {
    const trx = await tx.$queryRaw<{ id: string; status: string; nominal: number }[]>`
      SELECT id, status, nominal FROM "TransaksiLynk" WHERE "refId" = ${refId} FOR UPDATE`;
    if (!trx[0] || !refId) return { ok: false, pesan: PESAN_PKT.belumDiterima };
    if (trx[0].status === "DIKLAIM") return { ok: false, pesan: PESAN_PKT.sudahDiklaim };
    if (trx[0].nominal < harga) return { ok: false, pesan: PESAN_PKT.nominalKurang };
    // Kunci baris pengguna agar dua klaim bersamaan pada akun yang sama tidak saling menimpa masa aktif.
    const u = await tx.$queryRaw<{ premiumSampai: Date | null }[]>`SELECT "premiumSampai" FROM "user" WHERE id = ${userId} FOR UPDATE`;
    const sampai = hitungMasaAktifBaru(u[0]?.premiumSampai ?? null, sekarang);
    await tx.user.update({ where: { id: userId }, data: { premiumSampai: sampai } });
    await tx.transaksiLynk.update({ where: { id: trx[0].id }, data: { status: "DIKLAIM", diklaimOlehId: userId, diklaimAt: sekarang } });
    if (opsi.adminId) {
      await catatAudit({ adminId: opsi.adminId, aksi: "KLAIM_MANUAL", entitas: "TransaksiLynk", entitasId: trx[0].id, data: { userId, refId } }, tx);
    }
    return { ok: true, premiumSampai: sampai, pesan: PESAN_PKT.berhasil(sampai) };
  });

  if (!opsi.adminId) await catatPercobaan("KLAIM", userId, hasil.ok);
  if (!hasil.ok && !opsi.adminId && (await terkenaBatas("KLAIM", userId, sekarang))) return { ...hasil, terkunci: true };
  return hasil;
}

export async function klaimManual(adminId: string, transaksiId: string, email: string) {
  const user = await db.user.findFirst({ where: { email: email.trim().toLowerCase(), role: "PESERTA", dihapusAt: null } });
  if (!user) return { ok: false as const, pesan: PESAN_PKT.emailTidakAda };
  const t = await db.transaksiLynk.findUnique({ where: { id: transaksiId } });
  if (!t) return { ok: false as const, pesan: PESAN_PKT.belumDiterima };
  return klaimTransaksi(user.id, t.refId, { adminId });
}

/** FR-PKT-007: batalkan klaim yang salah; masa aktif dikurangi 12 bulan. */
export async function batalkanKlaim(adminId: string, transaksiId: string) {
  return db.$transaction(async (tx) => {
    const t = await tx.$queryRaw<{ id: string; status: string; diklaimOlehId: string | null }[]>`
      SELECT id, status, "diklaimOlehId" FROM "TransaksiLynk" WHERE id = ${transaksiId} FOR UPDATE`;
    if (!t[0] || t[0].status !== "DIKLAIM") return { ok: false as const, pesan: "Transaksi belum diklaim." };
    const uid = t[0].diklaimOlehId;
    if (uid) {
      const u = await tx.$queryRaw<{ premiumSampai: Date | null }[]>`SELECT "premiumSampai" FROM "user" WHERE id = ${uid} FOR UPDATE`;
      const lama = u[0]?.premiumSampai;
      if (lama) await tx.user.update({ where: { id: uid }, data: { premiumSampai: kurangiMasaAktif(lama) } });
    }
    await tx.transaksiLynk.update({ where: { id: transaksiId }, data: { status: "BELUM_DIKLAIM", diklaimOlehId: null, diklaimAt: null } });
    await catatAudit({ adminId, aksi: "BATALKAN_KLAIM", entitas: "TransaksiLynk", entitasId: transaksiId, data: { userId: uid } }, tx);
    return { ok: true as const };
  });
}

export async function klaimTerkunci(userId: string) {
  return terkenaBatas("KLAIM", userId);
}

// ───────────── FR-PKT-006 Daftar Transaksi Admin ─────────────

export type FilterTransaksi = { q?: string; status?: string; lama?: boolean; halaman?: number };

export async function daftarTransaksi(f: FilterTransaksi, sekarang = new Date()) {
  const where: Prisma.TransaksiLynkWhereInput = {};
  const q = f.q?.trim();
  if (q) where.OR = [{ refId: { contains: q, mode: "insensitive" } }, { diklaimOleh: { email: { contains: q, mode: "insensitive" } } }];
  if (f.status === "belum") where.status = "BELUM_DIKLAIM";
  if (f.status === "diklaim") where.status = "DIKLAIM";
  if (f.lama) where.AND = [{ status: "BELUM_DIKLAIM" }, { diterimaAt: { lt: new Date(sekarang.getTime() - 86_400_000) } }];
  const halaman = Math.max(1, f.halaman ?? 1);
  const [total, baris] = await Promise.all([
    db.transaksiLynk.count({ where }),
    db.transaksiLynk.findMany({
      where,
      orderBy: { diterimaAt: "desc" },
      skip: (halaman - 1) * PER_HALAMAN,
      take: PER_HALAMAN,
      include: { diklaimOleh: { select: { email: true } } },
    }),
  ]);
  return { total, baris };
}

export async function ringkasanTransaksi(sekarang = new Date()) {
  const t = tanggalWita(sekarang);
  const awalBulan = dariWita(t.tahun, t.bulan, 1);
  const [bulanIni, lama, nominal] = await Promise.all([
    db.transaksiLynk.count({ where: { diterimaAt: { gte: awalBulan } } }),
    db.transaksiLynk.count({ where: { status: "BELUM_DIKLAIM", diterimaAt: { lt: new Date(sekarang.getTime() - 86_400_000) } } }),
    db.transaksiLynk.aggregate({ where: { diterimaAt: { gte: awalBulan } }, _sum: { nominal: true } }),
  ]);
  return { bulanIni, lama, nominal: nominal._sum.nominal ?? 0 };
}

// ───────────── FR-PKT-005 Pengingat masa aktif ─────────────

export const HARI_PENGINGAT = [7, 1];

/** Dipanggil worker harian 00.05 WITA. Status Premium sendiri dihitung dari premiumSampai sehingga berakhir otomatis. */
export async function kirimPengingatMasaAktif(sekarang = new Date()) {
  const batasAtas = new Date(sekarang.getTime() + 8 * 86_400_000);
  const peserta = await db.user.findMany({
    where: { role: "PESERTA", status: "AKTIF", dihapusAt: null, premiumSampai: { gte: sekarang, lte: batasAtas } },
    select: { id: true, name: true, email: true, premiumSampai: true },
  });
  let terkirim = 0;
  for (const u of peserta) {
    if (!u.premiumSampai || !isPremium(u.premiumSampai, sekarang)) continue;
    const sisa = sisaHari(u.premiumSampai, sekarang);
    if (!HARI_PENGINGAT.includes(sisa)) continue;
    const r = await db.pengingatMasaAktif.createMany({ data: [{ userId: u.id, sisaHari: sisa, premiumSampai: u.premiumSampai }], skipDuplicates: true });
    if (r.count === 0) continue;
    await kirimEmail(emailPengingatMasaAktif(u.email, u.name, sisa, formatTanggal(u.premiumSampai)));
    terkirim += 1;
  }
  return terkirim;
}
