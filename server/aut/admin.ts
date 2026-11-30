// Layanan Kelola Pengguna untuk Admin (FR-AUT-010, FR-AUT-011, FR-AUT-013).
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { PER_HALAMAN } from "@/components/pola/Paginasi";
import { formatTanggalAngka, isPremium } from "@/lib/waktu";
import { hashToken } from "@/lib/auth";

export type FilterPengguna = { q?: string; paket?: string; status?: string; halaman?: number };

export function metodeMasuk(providers: string[]): "Google" | "Email" | "Keduanya" {
  const g = providers.includes("google");
  const e = providers.includes("credential");
  if (g && e) return "Keduanya";
  return g ? "Google" : "Email";
}

export function statusPaketLabel(premiumSampai: Date | null, sekarang = new Date()) {
  return isPremium(premiumSampai, sekarang) && premiumSampai ? `Premium s.d. ${formatTanggalAngka(premiumSampai)}` : "Gratis";
}

export async function daftarPengguna(f: FilterPengguna, sekarang = new Date()) {
  const where: Prisma.UserWhereInput = { dihapusAt: null };
  const q = f.q?.trim();
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }];
  if (f.paket === "premium") where.premiumSampai = { gte: sekarang };
  if (f.paket === "gratis") where.AND = [{ OR: [{ premiumSampai: null }, { premiumSampai: { lt: sekarang } }] }];
  if (f.status === "aktif") where.status = "AKTIF";
  if (f.status === "nonaktif") where.status = "NONAKTIF";
  const halaman = Math.max(1, f.halaman ?? 1);
  const [total, baris] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (halaman - 1) * PER_HALAMAN,
      take: PER_HALAMAN,
      include: { accounts: { select: { providerId: true } } },
    }),
  ]);
  return {
    total,
    baris: baris.map((u) => ({
      id: u.id,
      nama: u.name,
      email: u.email,
      role: u.role,
      metode: metodeMasuk(u.accounts.map((a) => a.providerId)),
      paket: statusPaketLabel(u.premiumSampai, sekarang),
      premium: isPremium(u.premiumSampai, sekarang),
      terverifikasi: u.emailVerified,
      daftar: u.createdAt,
      status: u.status,
    })),
  };
}

export async function detailPengguna(id: string, sekarang = new Date()) {
  const u = await db.user.findFirst({
    where: { id, dihapusAt: null },
    include: {
      accounts: { select: { providerId: true } },
      transaksi: { where: { status: "DIKLAIM" }, orderBy: { diklaimAt: "desc" }, select: { refId: true, diklaimAt: true } },
      _count: { select: { sessions: { where: { expiresAt: { gt: sekarang } } } } },
    },
  });
  if (!u) return null;
  return {
    id: u.id,
    nama: u.name,
    email: u.email,
    role: u.role,
    metode: metodeMasuk(u.accounts.map((a) => a.providerId)),
    paket: statusPaketLabel(u.premiumSampai, sekarang),
    premiumSampai: u.premiumSampai,
    terverifikasi: u.emailVerified,
    daftar: u.createdAt,
    status: u.status,
    sesiAktif: u._count.sessions,
    transaksi: u.transaksi,
  };
}

/** FR-AUT-011: nonaktifkan mengakhiri semua sesi; masa aktif paket tetap berjalan. */
export async function ubahStatusAkun(adminId: string, userId: string, status: "AKTIF" | "NONAKTIF") {
  if (adminId === userId) return { ok: false as const, pesan: "Tidak bisa mengubah status akun sendiri." };
  const u = await db.user.findFirst({ where: { id: userId, dihapusAt: null } });
  if (!u) return { ok: false as const, pesan: "Pengguna tidak ditemukan." };
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { status } });
    if (status === "NONAKTIF") {
      const sesi = await tx.session.findMany({ where: { userId }, select: { token: true } });
      await tx.sesiBerakhir.createMany({ data: sesi.map((s) => ({ tokenHash: hashToken(s.token), alasan: "nonaktif" })), skipDuplicates: true });
      await tx.session.deleteMany({ where: { userId } });
    }
    await catatAudit({ adminId, aksi: status === "NONAKTIF" ? "NONAKTIFKAN_AKUN" : "AKTIFKAN_AKUN", entitas: "User", entitasId: userId }, tx);
  });
  return { ok: true as const };
}

/**
 * FR-AUT-013: salinan data peserta dalam JSON, tanpa hash kata sandi.
 * Modul lain menambahkan datanya lewat `tambahanEkspor`.
 */
export async function eksporDataPeserta(adminId: string, userId: string) {
  const u = await db.user.findFirst({
    where: { id: userId, dihapusAt: null },
    include: {
      accounts: { select: { providerId: true, createdAt: true } },
      sessions: { select: { createdAt: true, lastActiveAt: true, userAgent: true, ipAddress: true, expiresAt: true } },
      transaksi: { select: { refId: true, nominal: true, diterimaAt: true, diklaimAt: true } },
      sesiTryout: {
        orderBy: { mulaiAt: "asc" },
        select: {
          id: true, percobaanKe: true, mulaiAt: true, batasWaktu: true, ditutupAt: true, status: true,
          skorTwk: true, skorTiu: true, skorTkp: true, skorTotal: true, memenuhiPg: true, durasiDetik: true,
          paket: { select: { nama: true } },
          jawaban: { select: { soalId: true, opsiLabel: true, ragu: true, updatedAt: true } },
        },
      },
      progresBab: { select: { selesaiAt: true, bab: { select: { judul: true, slug: true } } } },
    },
  });
  if (!u) return null;
  const data = {
    diekspor: new Date().toISOString(),
    akun: {
      id: u.id,
      nama: u.name,
      email: u.email,
      emailTerverifikasi: u.emailVerified,
      peran: u.role,
      statusAkun: u.status,
      preferensiTema: u.preferensiTema,
      tanggalDaftar: u.createdAt,
      metodeMasuk: u.accounts.map((a) => a.providerId),
    },
    statusPaket: { premiumSampai: u.premiumSampai, aktif: isPremium(u.premiumSampai) },
    sesiLogin: u.sessions,
    transaksiDiklaim: u.transaksi,
    sesiTryout: u.sesiTryout.map(({ paket, ...x }) => ({ ...x, paket: paket.nama })),
    progresModul: u.progresBab.map((p) => ({ bab: p.bab.judul, slug: p.bab.slug, selesaiAt: p.selesaiAt })),
  };
  await catatAudit({ adminId, aksi: "UNDUH_DATA_PESERTA", entitas: "User", entitasId: userId });
  return data;
}


/**
 * FR-AUT-013: hapus akun. Sesi login, akun Google, dan progres dihapus;
 * sesi tryout dianonimkan (nama "Peserta"); transaksi Lynk dilepas dari identitas.
 */
export async function hapusAkunPeserta(adminId: string, userId: string, konfirmasiEmail: string) {
  const u = await db.user.findFirst({ where: { id: userId, dihapusAt: null } });
  if (!u) return { ok: false as const, pesan: "Pengguna tidak ditemukan." };
  if (u.role === "ADMIN") return { ok: false as const, pesan: "Akun Admin tidak bisa dihapus dari sini." };
  if (konfirmasiEmail.trim().toLowerCase() !== u.email) return { ok: false as const, pesan: "Email konfirmasi tidak cocok." };
  await db.$transaction(async (tx) => {
    await tx.session.deleteMany({ where: { userId } });
    await tx.account.deleteMany({ where: { userId } });
    await tx.transaksiLynk.updateMany({ where: { diklaimOlehId: userId }, data: { diklaimOlehId: null } });
    await tx.progresBab.deleteMany({ where: { userId } });
    await tx.pengingatMasaAktif.deleteMany({ where: { userId } });
    await tx.user.update({
      where: { id: userId },
      data: {
        name: "Peserta",
        email: `dihapus-${userId}@anonim.invalid`,
        emailVerified: false,
        image: null,
        status: "NONAKTIF",
        dihapusAt: new Date(),
      },
    });
    await catatAudit({ adminId, aksi: "HAPUS_AKUN_PESERTA", entitas: "User", entitasId: userId }, tx);
  });
  return { ok: true as const };
}
