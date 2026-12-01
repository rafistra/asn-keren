// Layanan Tryout CAT (Bab 5 PRD). Semua aturan waktu dan akses ditegakkan di sini.
import { randomBytes } from "node:crypto";
import { bolehAkses, type PenggunaAkses } from "@/lib/akses";
import { db } from "@/lib/db";
import { teksOpsiKeHtml } from "@/lib/rumus";
import { Prisma } from "@/lib/generated/prisma/client";
import { hitungSkor, type SoalNilai } from "@/lib/penilaian";
import { teksHalangMulai } from "@/lib/pemeliharaan";
import { LABEL_OPSI, type SubtesT } from "@/lib/soal";
import { pemeliharaanPenghalang } from "@/server/kon/pemeliharaan";

type Pengguna = NonNullable<PenggunaAkses> & { id: string; emailVerified: boolean };

export const PESAN_TRY = {
  kosongJudul: "Tryout segera hadir",
  kosongSub: "Kami sedang menyiapkan paket tryout. Cek kembali nanti.",
  sesiLain: "Selesaikan dulu tryout yang sedang berjalan.",
  belumVerifikasi: "Verifikasi email Anda untuk melanjutkan.",
  tabLain: "Tryout ini dibuka di tab lain.",
  waktuHabis: "Waktu habis. Jawaban Anda telah dikirim.",
} as const;

export function infoAturan(a: { jumlahTwk: number; jumlahTiu: number; jumlahTkp: number; durasiMenit: number }) {
  return `${a.jumlahTwk + a.jumlahTiu + a.jumlahTkp} soal · ${a.durasiMenit} menit`;
}

// ───────────── FR-TRY-001 Daftar Tryout ─────────────

export async function daftarTryout(user: Pengguna, jenis?: "GRATIS" | "PREMIUM") {
  const paket = await db.paketTryout.findMany({
    // RB-KON-001: hanya paket Tayang.
    where: { status: "TAYANG", ...(jenis ? { jenis } : {}) },
    orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
    include: { aturanCat: true },
  });
  const sesi = await db.sesiTryout.findMany({
    where: { userId: user.id, paketId: { in: paket.map((p) => p.id) } },
    select: { id: true, paketId: true, status: true, skorTotal: true },
  });
  return paket.map((p) => {
    const milik = sesi.filter((s) => s.paketId === p.id);
    const berjalan = milik.find((s) => s.status === "BERJALAN");
    const selesai = milik.filter((s) => s.status === "SELESAI");
    const terbaik = selesai.length ? Math.max(...selesai.map((s) => s.skorTotal ?? 0)) : null;
    return {
      id: p.id,
      nama: p.nama,
      jenis: p.jenis,
      info: infoAturan(p.aturanCat),
      terkunci: p.jenis === "PREMIUM" && !bolehAkses(user, "PREMIUM"),
      status: berjalan ? ("berjalan" as const) : terbaik !== null ? ("selesai" as const) : ("belum" as const),
      skorTerbaik: terbaik,
      sesiBerjalanId: berjalan?.id ?? null,
    };
  });
}

// ───────────── FR-TRY-002 Petunjuk & Mulai ─────────────

export async function sesiBerjalanUser(userId: string) {
  return db.sesiTryout.findFirst({ where: { userId, status: "BERJALAN" }, include: { paket: { select: { id: true, nama: true } } } });
}

export async function detailPetunjuk(user: Pengguna, paketId: string) {
  const p = await db.paketTryout.findFirst({ where: { id: paketId, status: "TAYANG" }, include: { aturanCat: true } });
  if (!p) return null;
  await tutupJikaKedaluwarsa(user.id);
  const [berjalan, riwayat] = await Promise.all([
    sesiBerjalanUser(user.id),
    db.sesiTryout.findMany({ where: { userId: user.id, paketId, status: "SELESAI" }, orderBy: { percobaanKe: "desc" }, select: { id: true, percobaanKe: true, skorTotal: true, ditutupAt: true } }),
  ]);
  const penghalang = await pemeliharaanPenghalang(p.aturanCat.durasiMenit);
  return {
    paket: { id: p.id, nama: p.nama, jenis: p.jenis },
    aturan: p.aturanCat,
    terkunci: p.jenis === "PREMIUM" && !bolehAkses(user, "PREMIUM"),
    belumVerifikasi: !user.emailVerified,
    berjalanDiPaketIni: berjalan?.paketId === paketId ? berjalan.id : null,
    berjalanDiPaketLain: berjalan && berjalan.paketId !== paketId ? { paketId: berjalan.paketId, nama: berjalan.paket.nama } : null,
    pemeliharaan: penghalang ? teksHalangMulai(penghalang) : null,
    percobaanTerakhir: riwayat[0] ?? null,
    skorTerbaik: riwayat.length ? Math.max(...riwayat.map((r) => r.skorTotal ?? 0)) : null,
  };
}

export type HasilMulai = { ok: true; sesiId: string; baru: boolean } | { ok: false; pesan: string; kode: string };

/** Membuat Sesi Tryout dengan batas waktu dari server (FR-TRY-002, FR-TRY-007, RB-TRY-001/002). */
export async function mulaiSesi(user: Pengguna, paketId: string, sekarang = new Date()): Promise<HasilMulai> {
  if (!bolehAkses(user, "PESERTA")) return { ok: false, kode: "AKSES", pesan: "Tidak berhak." };
  if (!user.emailVerified) return { ok: false, kode: "VERIFIKASI", pesan: PESAN_TRY.belumVerifikasi };
  const p = await db.paketTryout.findFirst({ where: { id: paketId, status: "TAYANG" }, include: { aturanCat: true } });
  if (!p) return { ok: false, kode: "TIDAK_ADA", pesan: "Tryout tidak ditemukan." };
  if (p.jenis === "PREMIUM" && !bolehAkses(user, "PREMIUM", { sekarang })) return { ok: false, kode: "PREMIUM", pesan: "Tryout ini tersedia di Paket Premium." };

  await tutupJikaKedaluwarsa(user.id, sekarang);
  const berjalan = await db.sesiTryout.findFirst({ where: { userId: user.id, status: "BERJALAN" } });
  if (berjalan) {
    if (berjalan.paketId === paketId) return { ok: true, sesiId: berjalan.id, baru: false };
    return { ok: false, kode: "SESI_LAIN", pesan: PESAN_TRY.sesiLain };
  }
  const penghalang = await pemeliharaanPenghalang(p.aturanCat.durasiMenit, sekarang);
  if (penghalang) return { ok: false, kode: "PEMELIHARAAN", pesan: teksHalangMulai(penghalang) };

  const ke = (await db.sesiTryout.count({ where: { userId: user.id, paketId } })) + 1;
  try {
    const s = await db.sesiTryout.create({
      data: {
        userId: user.id,
        paketId,
        percobaanKe: ke,
        mulaiAt: sekarang,
        batasWaktu: new Date(sekarang.getTime() + p.aturanCat.durasiMenit * 60_000),
      },
    });
    return { ok: true, sesiId: s.id, baru: true };
  } catch (e) {
    // Permintaan bersamaan: partial unique index menjamin hanya satu sesi BERJALAN.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const ada = await db.sesiTryout.findFirst({ where: { userId: user.id, status: "BERJALAN" } });
      if (ada?.paketId === paketId) return { ok: true, sesiId: ada.id, baru: false };
      return { ok: false, kode: "SESI_LAIN", pesan: PESAN_TRY.sesiLain };
    }
    throw e;
  }
}

// ───────────── Penutupan & penilaian (FR-TRY-005, FR-TRY-008) ─────────────

/** Tutup sesi dan simpan skor sekali. Aman dipanggil bersamaan (baris dikunci). */
export async function tutupSesi(sesiId: string, opsi: { waktuHabis?: boolean; sekarang?: Date } = {}) {
  const sekarang = opsi.sekarang ?? new Date();
  return db.$transaction(async (tx) => {
    const kunci = await tx.$queryRaw<{ id: string; status: string }[]>`SELECT id, status FROM "SesiTryout" WHERE id = ${sesiId} FOR UPDATE`;
    if (!kunci[0] || kunci[0].status === "SELESAI") return tx.sesiTryout.findUnique({ where: { id: sesiId } });
    const s = await tx.sesiTryout.findUniqueOrThrow({
      where: { id: sesiId },
      include: {
        paket: { include: { aturanCat: true, soal: { include: { soal: { include: { opsi: true } } } } } },
        jawaban: true,
      },
    });
    const lewat = sekarang >= s.batasWaktu;
    const waktuHabis = Boolean(opsi.waktuHabis) || lewat;
    // Jika waktu habis, sesi dianggap selesai tepat pada batas waktu (RB-TRY-002).
    const ditutupAt = lewat ? s.batasWaktu : sekarang;
    const soal: SoalNilai[] = s.paket.soal.map((ps) => ({
      soalId: ps.soalId,
      subtes: ps.soal.subtes,
      kunci: ps.soal.opsi.find((o) => o.isKunci)?.label ?? null,
      bobot: ps.soal.subtes === "TKP" ? Object.fromEntries(ps.soal.opsi.map((o) => [o.label, o.bobot ?? 0])) : null,
    }));
    const jawaban = new Map(s.jawaban.map((j) => [j.soalId, j.opsiLabel]));
    const h = hitungSkor(soal, jawaban, s.paket.aturanCat);
    return tx.sesiTryout.update({
      where: { id: sesiId },
      data: {
        ...h,
        status: "SELESAI",
        ditutupAt,
        waktuHabis,
        tokenTab: null,
        durasiDetik: Math.max(0, Math.round((ditutupAt.getTime() - s.mulaiAt.getTime()) / 1000)),
      },
    });
  });
}

/** Sesi yang melewati batas waktu ditutup saat diakses (FR-TRY-005). */
export async function tutupJikaKedaluwarsa(userId: string, sekarang = new Date()) {
  const s = await db.sesiTryout.findFirst({ where: { userId, status: "BERJALAN", batasWaktu: { lte: sekarang } }, select: { id: true } });
  if (s) await tutupSesi(s.id, { waktuHabis: true, sekarang });
}

/** Dipanggil worker tiap menit. */
export async function tutupSesiKedaluwarsa(sekarang = new Date()) {
  const daftar = await db.sesiTryout.findMany({ where: { status: "BERJALAN", batasWaktu: { lte: sekarang } }, select: { id: true } });
  for (const s of daftar) await tutupSesi(s.id, { waktuHabis: true, sekarang });
  return daftar.length;
}

// ───────────── Layar CAT (FR-TRY-003..006) ─────────────
// Data soal satu paket sama untuk semua peserta; di-cache singkat agar lonjakan 500 peserta
// tidak memuat ulang 110 soal dari basis data untuk setiap orang (NFR-007).
type SoalCat = { nomor: number; soalId: number; subtes: SubtesT; teks: string; opsi: { label: string; teks: string; html: string | null; gambar: string | null }[] };
const cacheSoal = new Map<string, { waktu: number; soal: SoalCat[] }>();
const CACHE_SOAL_MS = 60_000;

async function soalPaketCat(paketId: string): Promise<SoalCat[]> {
  const c = cacheSoal.get(paketId);
  if (c && Date.now() - c.waktu < CACHE_SOAL_MS) return c.soal;
  const ps = await db.paketSoal.findMany({
    where: { paketId },
    orderBy: { urutan: "asc" },
    // Hanya kolom yang aman dikirim ke klien: tanpa isKunci, bobot, dan pembahasan.
    select: { soalId: true, soal: { select: { subtes: true, teks: true, opsi: { orderBy: { label: "asc" }, select: { label: true, teks: true, gambar: true } } } } },
  });
  // Rumus di teks opsi dirender di server, sehingga KaTeX tidak perlu dikirim ke Layar CAT.
  const soal = ps.map((x, i) => ({ nomor: i + 1, soalId: x.soalId, subtes: x.soal.subtes, teks: x.soal.teks, opsi: x.soal.opsi.map((o) => ({ ...o, html: teksOpsiKeHtml(o.teks) })) }));
  cacheSoal.set(paketId, { waktu: Date.now(), soal });
  return soal;
}

/**
 * Data untuk Layar CAT. Kunci dan bobot TKP TIDAK disertakan (CLAUDE.md §8 no. 5).
 * Tab diklaim terpisah lewat `klaimTab()` saat komponen klien dipasang.
 */
export async function muatSesiUjian(user: Pengguna, paketId: string, sekarang = new Date()) {
  await tutupJikaKedaluwarsa(user.id, sekarang);
  const s = await db.sesiTryout.findFirst({
    where: { userId: user.id, paketId, status: "BERJALAN" },
    include: { paket: { select: { nama: true, aturanCat: true } }, jawaban: { select: { soalId: true, opsiLabel: true, ragu: true } } },
  });
  if (!s) {
    const terakhir = await db.sesiTryout.findFirst({ where: { userId: user.id, paketId }, orderBy: { percobaanKe: "desc" }, select: { id: true, status: true, waktuHabis: true } });
    return { status: "tidak-berjalan" as const, sesiTerakhir: terakhir };
  }
  return {
    status: "berjalan" as const,
    sesi: {
      id: s.id,
      namaPaket: s.paket.nama,
      info: `${infoAturan(s.paket.aturanCat)} · Percobaan ke-${s.percobaanKe}`,
      batasWaktu: s.batasWaktu.toISOString(),
      waktuServer: sekarang.toISOString(),
      soalTerakhir: s.soalTerakhir,
      soal: await soalPaketCat(paketId),
      jawaban: Object.fromEntries(s.jawaban.map((j) => [j.soalId, { opsi: j.opsiLabel, ragu: j.ragu }])),
    },
  };
}

/**
 * Tab yang baru membuka Layar CAT mengklaim sesi; tab sebelumnya akan ditolak (FR-TRY-006).
 * Dipanggil klien saat mount, bukan saat render, agar prefetch tidak mengklaim tab.
 */
export async function klaimTab(userId: string, sesiId: string) {
  const tokenTab = randomBytes(12).toString("hex");
  const r = await db.sesiTryout.updateMany({ where: { id: sesiId, userId, status: "BERJALAN" }, data: { tokenTab } });
  return r.count === 1 ? tokenTab : null;
}

export type HasilSimpan =
  | { ok: true }
  | { ok: false; kode: "WAKTU_HABIS" | "SELESAI" | "TAB_LAIN" | "TIDAK_ADA" | "INPUT"; sesiId?: string };

/** FR-TRY-006: simpan satu jawaban/ragu. Ditolak setelah batas waktu (NFR-002). */
export async function simpanJawaban(
  userId: string,
  sesiId: string,
  input: { soalId: number; opsiLabel: string | null; ragu: boolean; nomor?: number; tokenTab: string },
  sekarang = new Date(),
): Promise<HasilSimpan> {
  const s = await db.sesiTryout.findFirst({ where: { id: sesiId, userId } });
  if (!s) return { ok: false, kode: "TIDAK_ADA" };
  if (s.status === "SELESAI") return { ok: false, kode: s.waktuHabis ? "WAKTU_HABIS" : "SELESAI", sesiId };
  if (sekarang >= s.batasWaktu) {
    await tutupSesi(s.id, { waktuHabis: true, sekarang });
    return { ok: false, kode: "WAKTU_HABIS", sesiId };
  }
  if (s.tokenTab !== input.tokenTab) return { ok: false, kode: "TAB_LAIN" };
  if (input.opsiLabel !== null && !(LABEL_OPSI as readonly string[]).includes(input.opsiLabel)) return { ok: false, kode: "INPUT" };
  const ada = await db.paketSoal.findUnique({ where: { paketId_soalId: { paketId: s.paketId, soalId: input.soalId } }, select: { id: true } });
  if (!ada) return { ok: false, kode: "INPUT" };
  await db.$transaction([
    db.jawaban.upsert({
      where: { sesiId_soalId: { sesiId, soalId: input.soalId } },
      create: { sesiId, soalId: input.soalId, opsiLabel: input.opsiLabel, ragu: input.ragu },
      update: { opsiLabel: input.opsiLabel, ragu: input.ragu },
    }),
    ...(input.nomor !== undefined ? [db.sesiTryout.update({ where: { id: sesiId }, data: { soalTerakhir: Math.max(0, Math.floor(input.nomor)) } })] : []),
  ]);
  return { ok: true };
}

export async function simpanPosisi(userId: string, sesiId: string, nomor: number, tokenTab: string) {
  await db.sesiTryout.updateMany({ where: { id: sesiId, userId, status: "BERJALAN", tokenTab }, data: { soalTerakhir: Math.max(0, Math.floor(nomor)) } });
}

/** Status ringan untuk denyut Layar CAT: tab lain, waktu habis. */
export async function statusSesi(userId: string, sesiId: string, tokenTab: string, sekarang = new Date()) {
  const s = await db.sesiTryout.findFirst({ where: { id: sesiId, userId }, select: { status: true, batasWaktu: true, tokenTab: true, waktuHabis: true } });
  if (!s) return { kode: "TIDAK_ADA" as const };
  if (s.status === "BERJALAN" && sekarang >= s.batasWaktu) {
    await tutupSesi(sesiId, { waktuHabis: true, sekarang });
    return { kode: "WAKTU_HABIS" as const };
  }
  if (s.status === "SELESAI") return { kode: s.waktuHabis ? ("WAKTU_HABIS" as const) : ("SELESAI" as const) };
  if (s.tokenTab !== tokenTab) return { kode: "TAB_LAIN" as const };
  return { kode: "OK" as const, batasWaktu: s.batasWaktu.toISOString(), waktuServer: sekarang.toISOString() };
}

/** "Akhiri Tes" (FR-TRY-005). */
export async function akhiriSesi(userId: string, sesiId: string, sekarang = new Date()) {
  const s = await db.sesiTryout.findFirst({ where: { id: sesiId, userId } });
  if (!s) return { ok: false as const };
  const r = await tutupSesi(s.id, { sekarang });
  return { ok: true as const, sesiId: s.id, waktuHabis: Boolean(r?.waktuHabis) };
}
