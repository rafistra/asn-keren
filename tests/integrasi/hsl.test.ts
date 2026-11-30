import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { db } from "@/lib/db";
import { buatPaketUji } from "@/prisma/data-uji";
import { akhiriSesi, klaimTab, mulaiSesi, muatSesiUjian, simpanJawaban } from "@/server/try/layanan";
import { ambilHasil, ambilPembahasan, analisisKelemahan, dataRanking, riwayat, trenSkor } from "@/server/hsl/layanan";
import { buatPeserta, kosongkanDb } from "./bantu";

beforeEach(kosongkanDb);

type User = Awaited<ReturnType<typeof buatPeserta>>["user"];
const PREMIUM = () => new Date(Date.now() + 30 * 86_400_000);

/** Kerjakan paket: `pilih` menentukan jawaban per soal (null = kosong, "kunci" = jawaban benar). */
async function kerjakan(user: User, paketId: string, pilih: (subtes: string, i: number) => string | null | "kunci") {
  const r = await mulaiSesi(user, paketId);
  if (!r.ok) throw new Error(r.pesan);
  const m = await muatSesiUjian(user, paketId);
  if (m.status !== "berjalan") throw new Error();
  const tok = (await klaimTab(user.id, m.sesi.id))!;
  for (const [i, s] of m.sesi.soal.entries()) {
    let l = pilih(s.subtes, i);
    if (l === "kunci") l = (await db.opsiSoal.findFirst({ where: { soalId: s.soalId, isKunci: true } }))?.label ?? "E";
    if (l) await simpanJawaban(user.id, r.sesiId, { soalId: s.soalId, opsiLabel: l, ragu: false, tokenTab: tok });
  }
  await akhiriSesi(user.id, r.sesiId);
  return r.sesiId;
}

describe("FR-HSL-001 Halaman Hasil", () => {
  it("FR-HSL-001: hanya pemilik sesi; percobaan pertama punya peringkat, percobaan ulang tidak", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS");
    const a = await buatPeserta();
    const b = await buatPeserta();
    const s1 = await kerjakan(a.user, paket.id, (_, i) => (i < 20 ? "kunci" : null));
    expect(await ambilHasil(b.user, s1)).toBeNull();
    const h = await ambilHasil(a.user, s1);
    expect(h && !h.berjalan && h.peringkat).toEqual({ peringkat: 1, total: 1 });
    if (h && !h.berjalan) {
      expect(h.subtes[0]).toMatchObject({ subtes: "TWK", skor: 100, pg: 65, benar: 20, salah: 0, kosong: 10 });
      expect(h.sesi.memenuhiPg).toBe(false);
    }
    const s2 = await kerjakan(a.user, paket.id, () => null);
    const h2 = await ambilHasil(a.user, s2);
    expect(h2 && !h2.berjalan && h2.peringkat).toBeNull();
    expect(h2 && !h2.berjalan && h2.sesi.percobaanKe).toBe(2);
  });
});

describe("FR-HSL-002/003 Pembahasan", () => {
  it("FR-HSL-003: GRT hanya menerima kunci & pembahasan untuk soal Contoh Pembahasan; status benar/salah tetap terkirim", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS", { contoh: 2 });
    const { user } = await buatPeserta();
    const sesiId = await kerjakan(user, paket.id, (_, i) => (i === 0 ? "kunci" : i === 2 ? "A" : null));
    const p = await ambilPembahasan(user, sesiId);
    expect(p).not.toBeNull();
    const [s0, s1, s2] = p!.soal;
    expect(s0).toMatchObject({ contohPembahasan: true, terbuka: true, status: "benar" });
    expect(s0.kunci).not.toBeNull();
    expect(s0.pembahasan).toContain("Jawaban yang tepat");
    expect(s1).toMatchObject({ contohPembahasan: true, status: "kosong" });
    expect(s2).toMatchObject({ terbuka: false, kunci: null, pembahasan: null, bobot: null });
    expect(["benar", "salah"]).toContain(s2.status);
    const tertutup = p!.soal.filter((x) => !x.terbuka);
    expect(JSON.stringify(tertutup)).not.toMatch(/"kunci":"[A-E]"|isKunci|"pembahasan":"/);
    const tkp = p!.soal.find((x) => x.subtes === "TKP")!;
    expect(tkp.bobot).toBeNull();
  });

  it("FR-HSL-002: PRM menerima kunci, bobot TKP, dan pembahasan semua soal", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS");
    const { user } = await buatPeserta({ premiumSampai: PREMIUM() });
    const sesiId = await kerjakan(user, paket.id, (sub) => (sub === "TKP" ? "A" : null));
    const p = await ambilPembahasan(user, sesiId);
    expect(p!.soal.every((x) => x.terbuka && x.pembahasan)).toBe(true);
    const tkp = p!.soal.find((x) => x.subtes === "TKP")!;
    expect(Object.keys(tkp.bobot!)).toEqual(["A", "B", "C", "D", "E"]);
    expect(tkp.status).toBe("terjawab");
  });

  it("FR-HSL-003: setelah Premium berakhir, pembahasan sesi lama kembali mengikuti aturan GRT", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS", { contoh: 0 });
    const { user } = await buatPeserta({ premiumSampai: PREMIUM() });
    const sesiId = await kerjakan(user, paket.id, () => null);
    const habis = await db.user.update({ where: { id: user.id }, data: { premiumSampai: new Date(Date.now() - 60_000) } });
    const p = await ambilPembahasan(habis, sesiId);
    expect(p!.soal.every((x) => !x.terbuka && x.pembahasan === null)).toBe(true);
  });
});

describe("FR-HSL-004 Ranking", () => {
  it("FR-HSL-004/RB-HSL-001/002: hanya percobaan pertama, nama disamarkan, baris milik peserta ditandai", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS");
    const a = await buatPeserta({ nama: "Andi Wijaya" });
    const b = await buatPeserta({ nama: "Budi Santoso" });
    await kerjakan(a.user, paket.id, (_, i) => (i < 10 ? "kunci" : null));
    await kerjakan(b.user, paket.id, (_, i) => (i < 5 ? "kunci" : null));
    await kerjakan(b.user, paket.id, () => "kunci"); // percobaan ke-2 tidak dihitung
    const r = await dataRanking(b.user, paket.id);
    expect(r && !r.terkunci && r.total).toBe(2);
    if (!r || r.terkunci) return;
    expect(r.atas.map((x) => x.nama)).toEqual(["Andi W.", "Budi S."]);
    expect(r.atas[1].milikSaya).toBe(true);
    expect(r.milik?.peringkat).toBe(2);
    expect(JSON.stringify(r)).not.toMatch(/Wijaya|Santoso|@contoh\.id/);
  });

  it("FR-HSL-004: ranking paket Premium hanya untuk PRM", async () => {
    const paket = await buatPaketUji(db, "Prem", "PREMIUM");
    const { user } = await buatPeserta();
    expect((await dataRanking(user, paket.id))?.terkunci).toBe(true);
    const prm = await db.user.update({ where: { id: user.id }, data: { premiumSampai: PREMIUM() } });
    expect((await dataRanking(prm, paket.id))?.terkunci).toBe(false);
  });

  it("FR-HSL-004: peserta yang belum mengerjakan tetap melihat tabel tanpa baris milik", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS");
    const a = await buatPeserta();
    const b = await buatPeserta();
    await kerjakan(a.user, paket.id, () => null);
    const r = await dataRanking(b.user, paket.id);
    expect(r && !r.terkunci && r.milik).toBeNull();
    expect(r && !r.terkunci && r.atas.length).toBe(1);
  });
});

describe("FR-HSL-005 Riwayat & FR-HSL-006 Analisis", () => {
  it("FR-HSL-005: riwayat urut terbaru; tren berisi sesi yang ditutup dan ambang total passing grade", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS");
    const { user } = await buatPeserta();
    const s1 = await kerjakan(user, paket.id, () => null);
    await db.sesiTryout.update({ where: { id: s1 }, data: { ditutupAt: new Date(Date.now() - 86_400_000) } });
    const s2 = await kerjakan(user, paket.id, (_, i) => (i < 3 ? "kunci" : null));
    const r = await riwayat(user.id);
    expect(r.total).toBe(2);
    expect(r.baris.map((x) => x.id)).toEqual([s2, s1]);
    const t = await trenSkor(user.id);
    expect(t.titik.map((x) => x.total)).toEqual([0, 15]);
    expect(t.ambang).toBe(65 + 80 + 166);
  });

  it("FR-HSL-006: persentase benar per topik TWK/TIU, rata-rata bobot TKP, topik < 5 soal = Data belum cukup", async () => {
    const paket = await buatPaketUji(db, "P1", "GRATIS");
    const { user } = await buatPeserta({ premiumSampai: PREMIUM() });
    // Dua percobaan agar setiap topik TWK punya ≥ 5 jawaban. TWK selalu benar, TIU dan TKP opsi A.
    await kerjakan(user, paket.id, (sub) => (sub === "TWK" ? "kunci" : "A"));
    await kerjakan(user, paket.id, (sub) => (sub === "TWK" ? "kunci" : "A"));
    const a = await analisisKelemahan(user.id);
    const twk = a.semua.filter((x) => x.subtes === "TWK" && x.cukup);
    expect(twk.length).toBeGreaterThan(0);
    expect(twk.every((x) => x.nilai === 100)).toBe(true);
    expect(a.semua.filter((x) => !x.cukup).every((x) => x.nilai === null)).toBe(true);
    const tkp = a.semua.find((x) => x.subtes === "TKP" && x.cukup)!;
    expect(tkp.nilai).toBeGreaterThanOrEqual(1);
    expect(tkp.nilai).toBeLessThanOrEqual(5);
    expect(a.terlemah.length).toBeLessThanOrEqual(3);
    expect(a.terlemah[0].subtes).not.toBe("TWK");
  });
});

import { formatNilaiTopik } from "@/server/hsl/layanan";
describe("FR-HSL-006 label nilai", () => {
  it("FR-HSL-006: topik dengan kurang dari 5 soal terjawab diberi label \"Data belum cukup\"", () => {
    expect(formatNilaiTopik({ subtes: "TWK", nilai: null, cukup: false })).toBe("Data belum cukup");
    expect(formatNilaiTopik({ subtes: "TIU", nilai: 62.4, cukup: true })).toBe("62% benar");
    expect(formatNilaiTopik({ subtes: "TKP", nilai: 3.45, cukup: true })).toBe("Rata-rata bobot 3,5");
  });
});
