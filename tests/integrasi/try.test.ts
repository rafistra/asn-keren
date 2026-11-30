import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { db } from "@/lib/db";
import { dariWita } from "@/lib/waktu";
import { buatPaketUji } from "@/prisma/data-uji";
import { jadwalkanPemeliharaan } from "@/server/kon/pemeliharaan";
import {
  akhiriSesi,
  daftarTryout,
  detailPetunjuk,
  klaimTab,
  mulaiSesi,
  muatSesiUjian,
  simpanJawaban,
  statusSesi,
  tutupSesi,
  tutupSesiKedaluwarsa,
} from "@/server/try/layanan";
import { buatAdmin, buatPeserta, kosongkanDb } from "./bantu";

beforeEach(kosongkanDb);

/** Muat Layar CAT lalu klaim tab seperti yang dilakukan klien saat mount. */
async function muat(user: { id: string } & Parameters<typeof muatSesiUjian>[0], paketId: string, sekarang?: Date) {
  const m = await muatSesiUjian(user, paketId, sekarang);
  if (m.status !== "berjalan") return m;
  const tokenTab = (await klaimTab(user.id, m.sesi.id))!;
  return { ...m, sesi: { ...m.sesi, tokenTab } };
}

const premiumSampai = () => new Date(Date.now() + 30 * 86_400_000);

async function siap() {
  const gratis = await buatPaketUji(db, "Tryout SKD #1", "GRATIS", { urutan: 2 });
  const premium = await buatPaketUji(db, "Tryout Premium #1", "PREMIUM", { urutan: 1 });
  const { user } = await buatPeserta();
  return { gratis, premium, user };
}

describe("FR-TRY-001 Daftar Tryout", () => {
  it("FR-TRY-001: hanya paket Tayang, urut sesuai Admin, info soal·menit, premium terkunci untuk GRT", async () => {
    const { gratis, premium, user } = await siap();
    await db.paketTryout.create({ data: { nama: "Draf", jenis: "GRATIS", aturanCatId: gratis.aturanCatId, status: "DRAF" } });
    const d = await daftarTryout(user);
    expect(d.map((x) => x.nama)).toEqual(["Tryout Premium #1", "Tryout SKD #1"]);
    expect(d[0]).toMatchObject({ id: premium.id, terkunci: true, info: "110 soal · 100 menit", status: "belum" });
    expect(d[1].terkunci).toBe(false);
    expect((await daftarTryout(user, "GRATIS")).map((x) => x.id)).toEqual([gratis.id]);
    const prm = await db.user.update({ where: { id: user.id }, data: { premiumSampai: premiumSampai() } });
    expect((await daftarTryout(prm))[0].terkunci).toBe(false);
  });

  it("FR-TRY-001: status peserta Sedang berjalan / Skor terbaik", async () => {
    const { gratis, user } = await siap();
    const m = await mulaiSesi(user, gratis.id);
    expect((await daftarTryout(user, "GRATIS"))[0]).toMatchObject({ status: "berjalan", sesiBerjalanId: m.ok ? m.sesiId : "" });
    await akhiriSesi(user.id, m.ok ? m.sesiId : "");
    expect((await daftarTryout(user, "GRATIS"))[0]).toMatchObject({ status: "selesai", skorTerbaik: 0 });
  });

  it("FR-TRY-001: belum ada paket Tayang → daftar kosong", async () => {
    const { user } = await buatPeserta();
    expect(await daftarTryout(user)).toEqual([]);
  });
});

describe("FR-TRY-002 Petunjuk & Mulai Sesi", () => {
  it("FR-TRY-002: server membuat sesi dengan waktu selesai = mulai + durasi", async () => {
    const { gratis, user } = await siap();
    const t = new Date("2027-01-05T02:00:00Z");
    const r = await mulaiSesi(user, gratis.id, t);
    expect(r.ok).toBe(true);
    const s = await db.sesiTryout.findUniqueOrThrow({ where: { id: r.ok ? r.sesiId : "" } });
    expect(s.mulaiAt.toISOString()).toBe(t.toISOString());
    expect(s.batasWaktu.toISOString()).toBe("2027-01-05T03:40:00.000Z");
    expect(s.status).toBe("BERJALAN");
    expect(s.percobaanKe).toBe(1);
  });

  it("FR-TRY-002: sesi berjalan di paket ini → Lanjutkan tanpa sesi baru; di paket lain → ditolak", async () => {
    const { gratis, premium, user } = await siap();
    const prm = await db.user.update({ where: { id: user.id }, data: { premiumSampai: premiumSampai() } });
    const a = await mulaiSesi(prm, gratis.id);
    const b = await mulaiSesi(prm, gratis.id);
    expect(b).toEqual({ ok: true, sesiId: a.ok ? a.sesiId : "", baru: false });
    expect(await mulaiSesi(prm, premium.id)).toEqual({ ok: false, kode: "SESI_LAIN", pesan: "Selesaikan dulu tryout yang sedang berjalan." });
    const d = await detailPetunjuk(prm, premium.id);
    expect(d?.berjalanDiPaketLain).toEqual({ paketId: gratis.id, nama: "Tryout SKD #1" });
  });

  it("RB-TRY-001: permintaan mulai bersamaan hanya menghasilkan satu sesi BERJALAN", async () => {
    const { gratis, premium, user } = await siap();
    const prm = await db.user.update({ where: { id: user.id }, data: { premiumSampai: premiumSampai() } });
    const hasil = await Promise.all([...Array(5)].map((_, i) => mulaiSesi(prm, i % 2 ? gratis.id : premium.id)));
    expect(await db.sesiTryout.count({ where: { userId: user.id, status: "BERJALAN" } })).toBe(1);
    expect(hasil.filter((h) => h.ok).length).toBeGreaterThanOrEqual(1);
  });

  it("RB-TRY-001: partial unique index menolak sesi BERJALAN kedua di tingkat basis data", async () => {
    const { gratis, user } = await siap();
    await mulaiSesi(user, gratis.id);
    await expect(
      db.sesiTryout.create({ data: { userId: user.id, paketId: gratis.id, percobaanKe: 9, batasWaktu: new Date() } }),
    ).rejects.toThrow();
  });

  it("FR-TRY-002: GRT membuka paket Premium → terkunci; email belum terverifikasi → RB-AUT-002", async () => {
    const { premium, gratis, user } = await siap();
    expect((await mulaiSesi(user, premium.id)).ok).toBe(false);
    expect((await detailPetunjuk(user, premium.id))?.terkunci).toBe(true);
    const belum = await db.user.update({ where: { id: user.id }, data: { emailVerified: false } });
    expect(await mulaiSesi(belum, gratis.id)).toEqual({ ok: false, kode: "VERIFIKASI", pesan: "Verifikasi email Anda untuk melanjutkan." });
  });

  it("FR-KON-009: tryout tidak bisa dimulai bila selesainya melewati awal pemeliharaan", async () => {
    const { gratis, user } = await siap();
    const admin = await buatAdmin();
    const mulai = new Date(Date.now() + 60 * 60_000);
    await jadwalkanPemeliharaan(admin.user.id, { mulai, durasiMenit: 30, keterangan: "Pembaruan" });
    const r = await mulaiSesi(user, gratis.id);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.pesan).toMatch(/^Tryout baru dapat dimulai setelah pemeliharaan selesai pukul \d{2}\.\d{2} WITA\.$/);
  });

  it("FR-TRY-002: ringkasan aturan dan riwayat singkat paket", async () => {
    const { gratis, user } = await siap();
    const d = await detailPetunjuk(user, gratis.id);
    expect(d?.aturan).toMatchObject({ jumlahTwk: 30, jumlahTiu: 35, jumlahTkp: 45, durasiMenit: 100, pgTwk: 65, pgTiu: 80, pgTkp: 166 });
    expect(d?.percobaanTerakhir).toBeNull();
    expect(await detailPetunjuk(user, "tidak-ada")).toBeNull();
  });
});

describe("FR-TRY-003/006 Layar CAT, autosave & lanjutkan", () => {
  it("CLAUDE §8.5: data soal di Layar CAT tanpa kunci dan tanpa bobot TKP; urutan TWK → TIU → TKP", async () => {
    const { gratis, user } = await siap();
    await mulaiSesi(user, gratis.id);
    const m = await muat(user, gratis.id);
    expect(m.status).toBe("berjalan");
    if (m.status !== "berjalan") return;
    const json = JSON.stringify(m);
    expect(json).not.toMatch(/isKunci|bobot|pembahasan|kunci/i);
    expect(m.sesi.soal).toHaveLength(110);
    expect(m.sesi.soal[0].subtes).toBe("TWK");
    expect(m.sesi.soal[30].subtes).toBe("TIU");
    expect(m.sesi.soal[65].subtes).toBe("TKP");
    expect(m.sesi.soal[0].opsi.map((o) => o.label)).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("FR-TRY-006: jawaban, hapus jawaban, dan ragu tersimpan; muat ulang memulihkan jawaban dan soal terakhir", async () => {
    const { gratis, user } = await siap();
    const r = await mulaiSesi(user, gratis.id);
    const sesiId = r.ok ? r.sesiId : "";
    const m1 = await muat(user, gratis.id);
    if (m1.status !== "berjalan") throw new Error();
    const [s1, s2] = m1.sesi.soal;
    const tok = m1.sesi.tokenTab;
    expect(await simpanJawaban(user.id, sesiId, { soalId: s1.soalId, opsiLabel: "B", ragu: false, nomor: 0, tokenTab: tok })).toEqual({ ok: true });
    await simpanJawaban(user.id, sesiId, { soalId: s1.soalId, opsiLabel: "C", ragu: false, nomor: 0, tokenTab: tok });
    await simpanJawaban(user.id, sesiId, { soalId: s2.soalId, opsiLabel: "A", ragu: true, nomor: 1, tokenTab: tok });
    await simpanJawaban(user.id, sesiId, { soalId: s2.soalId, opsiLabel: null, ragu: true, nomor: 1, tokenTab: tok });
    const m2 = await muat(user, gratis.id);
    if (m2.status !== "berjalan") throw new Error();
    expect(m2.sesi.jawaban[s1.soalId]).toEqual({ opsi: "C", ragu: false });
    expect(m2.sesi.jawaban[s2.soalId]).toEqual({ opsi: null, ragu: true });
    expect(m2.sesi.soalTerakhir).toBe(1);
    expect(m2.sesi.batasWaktu).toBe(m1.sesi.batasWaktu);
  });

  it("FR-TRY-006: sesi dibuka di tab kedua → tab pertama ditolak (409)", async () => {
    const { gratis, user } = await siap();
    const r = await mulaiSesi(user, gratis.id);
    const sesiId = r.ok ? r.sesiId : "";
    const tab1 = await muat(user, gratis.id);
    const tab2 = await muat(user, gratis.id);
    if (tab1.status !== "berjalan" || tab2.status !== "berjalan") throw new Error();
    const soalId = tab1.sesi.soal[0].soalId;
    expect(await simpanJawaban(user.id, sesiId, { soalId, opsiLabel: "A", ragu: false, tokenTab: tab1.sesi.tokenTab })).toEqual({ ok: false, kode: "TAB_LAIN" });
    expect((await statusSesi(user.id, sesiId, tab1.sesi.tokenTab)).kode).toBe("TAB_LAIN");
    expect(await simpanJawaban(user.id, sesiId, { soalId, opsiLabel: "A", ragu: false, tokenTab: tab2.sesi.tokenTab })).toEqual({ ok: true });
  });

  it("FR-TRY-006: soal di luar paket atau sesi milik orang lain ditolak", async () => {
    const { gratis, user } = await siap();
    const lain = await buatPeserta();
    const r = await mulaiSesi(user, gratis.id);
    const m = await muat(user, gratis.id);
    if (m.status !== "berjalan" || !r.ok) throw new Error();
    expect(await simpanJawaban(user.id, r.sesiId, { soalId: 999999, opsiLabel: "A", ragu: false, tokenTab: m.sesi.tokenTab })).toEqual({ ok: false, kode: "INPUT" });
    expect(await simpanJawaban(lain.user.id, r.sesiId, { soalId: m.sesi.soal[0].soalId, opsiLabel: "A", ragu: false, tokenTab: m.sesi.tokenTab })).toEqual({ ok: false, kode: "TIDAK_ADA" });
  });
});

describe("FR-TRY-005 Timer & Akhiri Tes", () => {
  it("FR-TRY-005/NFR-002: jawaban setelah batas waktu ditolak dan sesi ditutup dengan jawaban tersimpan", async () => {
    const { gratis, user } = await siap();
    const t0 = new Date();
    const r = await mulaiSesi(user, gratis.id, t0);
    const m = await muat(user, gratis.id, t0);
    if (m.status !== "berjalan" || !r.ok) throw new Error();
    const twk1 = m.sesi.soal[0];
    const kunci = (await db.opsiSoal.findFirstOrThrow({ where: { soalId: twk1.soalId, isKunci: true } })).label;
    await simpanJawaban(user.id, r.sesiId, { soalId: twk1.soalId, opsiLabel: kunci, ragu: false, tokenTab: m.sesi.tokenTab }, new Date(t0.getTime() + 60_000));
    const telat = new Date(t0.getTime() + 100 * 60_000 + 1000);
    expect(await simpanJawaban(user.id, r.sesiId, { soalId: m.sesi.soal[1].soalId, opsiLabel: "A", ragu: false, tokenTab: m.sesi.tokenTab }, telat)).toEqual({
      ok: false, kode: "WAKTU_HABIS", sesiId: r.sesiId,
    });
    const s = await db.sesiTryout.findUniqueOrThrow({ where: { id: r.sesiId } });
    expect(s).toMatchObject({ status: "SELESAI", waktuHabis: true, skorTwk: 5, benarTwk: 1, kosongTwk: 29, durasiDetik: 6000 });
    expect(s.ditutupAt?.toISOString()).toBe(s.batasWaktu.toISOString());
    expect(await db.jawaban.count({ where: { sesiId: r.sesiId } })).toBe(1);
  });

  it("FR-TRY-005: worker menutup sesi yang waktunya habis saat peserta tidak membuka halaman", async () => {
    const { gratis, user } = await siap();
    const lama = new Date(Date.now() - 101 * 60_000);
    const r = await mulaiSesi(user, gratis.id, lama);
    expect(await tutupSesiKedaluwarsa()).toBe(1);
    expect((await db.sesiTryout.findUniqueOrThrow({ where: { id: r.ok ? r.sesiId : "" } })).status).toBe("SELESAI");
    expect(await tutupSesiKedaluwarsa()).toBe(0);
  });

  it("FR-TRY-005: sesi kedaluwarsa juga ditutup saat diakses", async () => {
    const { gratis, user } = await siap();
    await mulaiSesi(user, gratis.id, new Date(Date.now() - 101 * 60_000));
    const m = await muat(user, gratis.id);
    expect(m.status).toBe("tidak-berjalan");
    if (m.status === "tidak-berjalan") expect(m.sesiTerakhir).toMatchObject({ status: "SELESAI", waktuHabis: true });
  });

  it("FR-TRY-005: Akhiri Tes menutup sesi dan menghitung skor; penutupan bersamaan tetap satu kali", async () => {
    const { gratis, user } = await siap();
    const r = await mulaiSesi(user, gratis.id);
    const id = r.ok ? r.sesiId : "";
    const [a, b] = await Promise.all([akhiriSesi(user.id, id), tutupSesi(id)]);
    expect(a.ok).toBe(true);
    expect(b?.status).toBe("SELESAI");
    const s = await db.sesiTryout.findUniqueOrThrow({ where: { id } });
    expect(s).toMatchObject({ status: "SELESAI", waktuHabis: false, skorTotal: 0, memenuhiPg: false });
  });
});

describe("FR-TRY-007 Ulangi & FR-TRY-008 Penilaian", () => {
  it("FR-TRY-007: Kerjakan Lagi membuat sesi baru dengan jawaban kosong dan nomor percobaan berikutnya", async () => {
    const { gratis, user } = await siap();
    const a = await mulaiSesi(user, gratis.id);
    const m = await muat(user, gratis.id);
    if (m.status !== "berjalan" || !a.ok) throw new Error();
    await simpanJawaban(user.id, a.sesiId, { soalId: m.sesi.soal[0].soalId, opsiLabel: "A", ragu: false, tokenTab: m.sesi.tokenTab });
    await akhiriSesi(user.id, a.sesiId);
    const b = await mulaiSesi(user, gratis.id);
    expect(b.ok && b.baru).toBe(true);
    const s = await db.sesiTryout.findUniqueOrThrow({ where: { id: b.ok ? b.sesiId : "" }, include: { _count: { select: { jawaban: true } } } });
    expect(s.percobaanKe).toBe(2);
    expect(s._count.jawaban).toBe(0);
  });

  it("FR-TRY-008/RB-KON-003: skor disimpan permanen dan tidak berubah meski kunci soal diubah", async () => {
    const { gratis, user } = await siap();
    const r = await mulaiSesi(user, gratis.id);
    const m = await muat(user, gratis.id);
    if (m.status !== "berjalan" || !r.ok) throw new Error();
    const soal = m.sesi.soal[0];
    const kunci = (await db.opsiSoal.findFirstOrThrow({ where: { soalId: soal.soalId, isKunci: true } })).label;
    await simpanJawaban(user.id, r.sesiId, { soalId: soal.soalId, opsiLabel: kunci, ragu: true, tokenTab: m.sesi.tokenTab });
    const tkp = m.sesi.soal[65];
    await simpanJawaban(user.id, r.sesiId, { soalId: tkp.soalId, opsiLabel: "A", ragu: false, tokenTab: m.sesi.tokenTab });
    await akhiriSesi(user.id, r.sesiId);
    const bobotA = (await db.opsiSoal.findFirstOrThrow({ where: { soalId: tkp.soalId, label: "A" } })).bobot!;
    const s1 = await db.sesiTryout.findUniqueOrThrow({ where: { id: r.sesiId } });
    expect(s1).toMatchObject({ skorTwk: 5, benarTwk: 1, skorTkp: bobotA, kosongTkp: 44, skorTotal: 5 + bobotA });
    // Admin mengubah kunci setelah sesi ditutup.
    await db.opsiSoal.updateMany({ where: { soalId: soal.soalId }, data: { isKunci: false } });
    await tutupSesi(r.sesiId);
    const s2 = await db.sesiTryout.findUniqueOrThrow({ where: { id: r.sesiId } });
    expect(s2.skorTwk).toBe(5);
    expect(s2.skorTotal).toBe(s1.skorTotal);
  });

  it("FR-AUT-006: sesi tryout tetap berjalan setelah sesi login diakhiri", async () => {
    const { gratis, user } = await siap();
    const r = await mulaiSesi(user, gratis.id);
    await db.session.deleteMany({ where: { userId: user.id } });
    const m = await muat(user, gratis.id);
    expect(m.status).toBe("berjalan");
    if (m.status === "berjalan" && r.ok) expect(m.sesi.id).toBe(r.sesiId);
  });
});

describe("waktu WITA", () => {
  it("batas waktu disimpan UTC", () => {
    expect(dariWita(2027, 0, 5, 10, 0).toISOString()).toBe("2027-01-05T02:00:00.000Z");
  });
});
