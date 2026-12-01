// Hasil, Pembahasan & Ranking (Bab 6 PRD).
import { bolehAkses, type PenggunaAkses } from "@/lib/akses";
import { db } from "@/lib/db";
import { teksOpsiKeHtml } from "@/lib/rumus";
import { BATAS_TABEL_RANKING, samarkanNama, urutkanRanking, type BarisRanking } from "@/lib/ranking";
import type { SubtesT } from "@/lib/soal";
import { PER_HALAMAN } from "@/lib/paginasi";

type Pengguna = NonNullable<PenggunaAkses> & { id: string };

// ───────────── Ranking (FR-HSL-004) ─────────────

/** Hanya percobaan pertama yang sudah ditutup (RB-HSL-001). */
export async function barisRanking(paketId: string) {
  const sesi = await db.sesiTryout.findMany({
    where: { paketId, percobaanKe: 1, status: "SELESAI" },
    select: {
      id: true, userId: true, skorTotal: true, skorTwk: true, skorTiu: true, skorTkp: true, memenuhiPg: true, ditutupAt: true,
      user: { select: { name: true } },
    },
  });
  const baris: BarisRanking[] = sesi.map((s) => ({
    sesiId: s.id,
    userId: s.userId,
    nama: s.user.name,
    skorTotal: s.skorTotal ?? 0,
    skorTwk: s.skorTwk ?? 0,
    skorTiu: s.skorTiu ?? 0,
    skorTkp: s.skorTkp ?? 0,
    memenuhiPg: Boolean(s.memenuhiPg),
    ditutupAt: s.ditutupAt ?? new Date(0),
  }));
  return urutkanRanking(baris);
}

export async function peringkatSesi(paketId: string, sesiId: string) {
  const r = await barisRanking(paketId);
  const i = r.findIndex((x) => x.sesiId === sesiId);
  return i < 0 ? null : { peringkat: i + 1, total: r.length };
}

export async function dataRanking(user: Pengguna, paketId: string) {
  const p = await db.paketTryout.findUnique({ where: { id: paketId }, select: { id: true, nama: true, jenis: true, status: true } });
  if (!p || p.status !== "TAYANG") return null;
  // Ranking paket Gratis: level Peserta. Ranking paket Premium: hanya PRM.
  const terkunci = p.jenis === "PREMIUM" ? !bolehAkses(user, "PREMIUM") : !bolehAkses(user, "PESERTA");
  if (terkunci) return { paket: p, terkunci: true as const };
  const semua = await barisRanking(paketId);
  // Nama lengkap dan email tidak pernah dikirim ke peserta lain (RB-HSL-002).
  const publik = (x: (typeof semua)[number]) => ({
    peringkat: x.peringkat,
    nama: samarkanNama(x.nama),
    skorTotal: x.skorTotal,
    skorTwk: x.skorTwk,
    skorTiu: x.skorTiu,
    skorTkp: x.skorTkp,
    memenuhiPg: x.memenuhiPg,
    milikSaya: x.userId === user.id,
  });
  const milik = semua.find((x) => x.userId === user.id);
  return {
    paket: p,
    terkunci: false as const,
    total: semua.length,
    atas: semua.slice(0, BATAS_TABEL_RANKING).map(publik),
    milik: milik ? publik(milik) : null,
    milikDiLuarAtas: milik ? milik.peringkat > BATAS_TABEL_RANKING : false,
  };
}

// ───────────── Hasil (FR-HSL-001) ─────────────

export async function ambilHasil(user: Pengguna, sesiId: string) {
  const s = await db.sesiTryout.findFirst({
    where: { id: sesiId, userId: user.id },
    include: { paket: { include: { aturanCat: true } } },
  });
  if (!s) return null;
  if (s.status === "BERJALAN") return { berjalan: true as const, paketId: s.paketId };
  const a = s.paket.aturanCat;
  const peringkat = s.percobaanKe === 1 ? await peringkatSesi(s.paketId, s.id) : null;
  return {
    berjalan: false as const,
    sesi: s,
    paket: { id: s.paket.id, nama: s.paket.nama, jenis: s.paket.jenis, tayang: s.paket.status === "TAYANG" },
    subtes: [
      { subtes: "TWK", skor: s.skorTwk ?? 0, pg: a.pgTwk, maks: a.jumlahTwk * a.nilaiBenar, benar: s.benarTwk, salah: s.salahTwk, kosong: s.kosongTwk },
      { subtes: "TIU", skor: s.skorTiu ?? 0, pg: a.pgTiu, maks: a.jumlahTiu * a.nilaiBenar, benar: s.benarTiu, salah: s.salahTiu, kosong: s.kosongTiu },
      { subtes: "TKP", skor: s.skorTkp ?? 0, pg: a.pgTkp, maks: a.jumlahTkp * 5, benar: null, salah: null, kosong: s.kosongTkp },
    ],
    peringkat,
  };
}

// ───────────── Pembahasan (FR-HSL-002, FR-HSL-003) ─────────────

export type StatusJawaban = "benar" | "salah" | "kosong" | "terjawab";

/**
 * Payload pembahasan disaring di server: kunci, bobot TKP, dan pembahasan hanya dikirim
 * bila boleh diakses (PRM, atau soal Contoh Pembahasan untuk GRT). Status benar/salah selalu dikirim.
 */
export async function ambilPembahasan(user: Pengguna, sesiId: string) {
  const s = await db.sesiTryout.findFirst({
    where: { id: sesiId, userId: user.id, status: "SELESAI" },
    include: {
      paket: { include: { soal: { orderBy: { urutan: "asc" }, include: { soal: { include: { opsi: { orderBy: { label: "asc" } } } } } } } },
      jawaban: true,
    },
  });
  if (!s) return null;
  const premium = bolehAkses(user, "PREMIUM");
  const jw = new Map(s.jawaban.map((j) => [j.soalId, j]));
  const soal = s.paket.soal.map((ps, i) => {
    const so = ps.soal;
    const j = jw.get(so.id);
    const jawaban = j?.opsiLabel ?? null;
    const kunci = so.opsi.find((o) => o.isKunci)?.label ?? null;
    const status: StatusJawaban = jawaban === null ? "kosong" : so.subtes === "TKP" ? "terjawab" : jawaban === kunci ? "benar" : "salah";
    const terbuka = bolehAkses(user, "PREMIUM", { contohPembahasan: ps.contohPembahasan });
    return {
      nomor: i + 1,
      soalId: so.id,
      subtes: so.subtes as SubtesT,
      teks: so.teks,
      opsi: so.opsi.map((o) => ({ label: o.label, teks: o.teks, html: teksOpsiKeHtml(o.teks), gambar: o.gambar })),
      jawaban,
      ragu: Boolean(j?.ragu),
      status,
      contohPembahasan: ps.contohPembahasan,
      terbuka,
      kunci: terbuka && so.subtes !== "TKP" ? kunci : null,
      bobot: terbuka && so.subtes === "TKP" ? Object.fromEntries(so.opsi.map((o) => [o.label, o.bobot ?? 0])) : null,
      pembahasan: terbuka ? so.pembahasan : null,
    };
  });
  return { sesi: { id: s.id, percobaanKe: s.percobaanKe }, paket: { id: s.paket.id, nama: s.paket.nama, jenis: s.paket.jenis }, premium, soal };
}

// ───────────── Riwayat (FR-HSL-005) ─────────────

export async function riwayat(userId: string, halaman = 1) {
  const where = { userId, status: "SELESAI" as const };
  const [total, baris] = await Promise.all([
    db.sesiTryout.count({ where }),
    db.sesiTryout.findMany({
      where,
      orderBy: { ditutupAt: "desc" },
      skip: (Math.max(1, halaman) - 1) * PER_HALAMAN,
      take: PER_HALAMAN,
      include: { paket: { select: { nama: true } } },
    }),
  ]);
  return { total, baris };
}

/** Grafik "Tren Skor Total" 10 sesi terakhir yang ditutup, dengan ambang total passing grade. */
export async function trenSkor(userId: string) {
  const s = await db.sesiTryout.findMany({
    where: { userId, status: "SELESAI" },
    orderBy: { ditutupAt: "desc" },
    take: 10,
    include: { paket: { select: { nama: true, aturanCat: { select: { pgTwk: true, pgTiu: true, pgTkp: true } } } } },
  });
  const titik = s.reverse().map((x) => ({ sesiId: x.id, nama: x.paket.nama, total: x.skorTotal ?? 0, tanggal: x.ditutupAt! }));
  const a = s.at(-1)?.paket.aturanCat ?? (await db.aturanCat.findFirst({ where: { aktif: true } }));
  return { titik, ambang: a ? a.pgTwk + a.pgTiu + a.pgTkp : null };
}

// ───────────── Analisis Kelemahan (FR-HSL-006) ─────────────

export const MIN_SOAL_ANALISIS = 5;

export async function analisisKelemahan(userId: string) {
  const jawaban = await db.jawaban.findMany({
    where: { sesi: { userId, status: "SELESAI" }, opsiLabel: { not: null } },
    select: { opsiLabel: true, soal: { select: { subtes: true, topikId: true, topik: { select: { nama: true } }, opsi: { select: { label: true, isKunci: true, bobot: true } } } } },
  });
  const per = new Map<string, { topikId: string; nama: string; subtes: SubtesT; n: number; nilai: number }>();
  for (const j of jawaban) {
    const so = j.soal;
    const t = per.get(so.topikId) ?? { topikId: so.topikId, nama: so.topik.nama, subtes: so.subtes, n: 0, nilai: 0 };
    t.n += 1;
    if (so.subtes === "TKP") t.nilai += so.opsi.find((o) => o.label === j.opsiLabel)?.bobot ?? 0;
    else t.nilai += so.opsi.find((o) => o.label === j.opsiLabel)?.isKunci ? 1 : 0;
    per.set(so.topikId, t);
  }
  const topik = await db.topik.findMany({ orderBy: [{ subtes: "asc" }, { createdAt: "asc" }] });
  const bab = await db.babModul.findMany({ where: { status: "TAYANG" }, orderBy: { urutan: "asc" }, select: { topikId: true, slug: true } });
  const babPer = new Map<string, string>();
  for (const b of bab) if (!babPer.has(b.topikId)) babPer.set(b.topikId, b.slug);

  const semua = topik.map((t) => {
    const d = per.get(t.id);
    const n = d?.n ?? 0;
    const cukup = n >= MIN_SOAL_ANALISIS;
    // TWK/TIU: persentase benar. TKP: rata-rata bobot 1–5. Untuk peringkat kelemahan, keduanya dinormalisasi ke 0–1.
    const nilai = !cukup || !d ? null : t.subtes === "TKP" ? d.nilai / n : (d.nilai / n) * 100;
    const skala = nilai === null ? null : t.subtes === "TKP" ? (nilai - 1) / 4 : nilai / 100;
    return { topikId: t.id, nama: t.nama, subtes: t.subtes as SubtesT, jumlah: n, cukup, nilai, skala, slugBab: babPer.get(t.id) ?? null };
  });
  const terlemah = semua.filter((x) => x.skala !== null).sort((a, b) => a.skala! - b.skala!).slice(0, 3);
  return { semua, terlemah };
}

export function formatNilaiTopik(x: { subtes: SubtesT; nilai: number | null; cukup: boolean }) {
  if (!x.cukup || x.nilai === null) return "Data belum cukup";
  return x.subtes === "TKP" ? `Rata-rata bobot ${x.nilai.toLocaleString("id-ID", { maximumFractionDigits: 1 })}` : `${Math.round(x.nilai)}% benar`;
}
