import { beforeEach, describe, expect, it, vi } from "vitest";
const terkirim: { kepada: string; subjek: string }[] = [];
vi.mock("@/lib/email", async (asli) => ({
  ...(await asli<typeof import("@/lib/email")>()),
  kirimEmail: vi.fn(async (p: { kepada: string; subjek: string }) => {
    terkirim.push(p);
    return true;
  }),
}));

import fixture from "../fixtures/lynk-webhook.json";
import { db } from "@/lib/db";
import { hitungSignature } from "@/lib/lynk";
import { dariWita } from "@/lib/waktu";
import { POST as webhook } from "@/app/api/webhooks/lynk/route";
import {
  batalkanKlaim,
  daftarTransaksi,
  kirimPengingatMasaAktif,
  klaimManual,
  klaimTransaksi,
  ringkasanTransaksi,
  simpanPengaturan,
} from "@/server/pkt/layanan";
import { seedKonten } from "@/prisma/seed-konten";
import { buatAdmin, buatPeserta, kosongkanDb } from "./bantu";

beforeEach(async () => {
  await kosongkanDb();
  await seedKonten(db);
  terkirim.length = 0;
});

function payload(refId: string, nominal = 50000, messageId = `msg-${refId}`) {
  const p = structuredClone(fixture) as typeof fixture;
  p.data.message_data.refId = refId;
  p.data.message_data.totals.grandTotal = nominal;
  p.data.message_id = messageId;
  return p;
}
async function kirimWebhook(p: ReturnType<typeof payload>, sig?: string) {
  const s = sig ?? hitungSignature({ refId: p.data.message_data.refId, nominal: p.data.message_data.totals.grandTotal, messageId: p.data.message_id }, "kunci-uji");
  return webhook(new Request("http://localhost/api/webhooks/lynk", { method: "POST", body: JSON.stringify(p), headers: { "X-Lynk-Signature": s } }));
}

describe("FR-PKT-003 Penerimaan Webhook", () => {
  it("FR-PKT-003: transaksi valid dicatat Belum Diklaim dengan payload mentah; tidak mengaktifkan Premium (RB-PKT-003)", async () => {
    const { user } = await buatPeserta();
    const r = await kirimWebhook(payload("LYNK-A1"));
    expect(r.status).toBe(200);
    const t = await db.transaksiLynk.findUniqueOrThrow({ where: { refId: "LYNK-A1" } });
    expect(t).toMatchObject({ nominal: 50000, messageId: "msg-LYNK-A1", status: "BELUM_DIKLAIM", diklaimOlehId: null });
    expect((t.payload as { _catatan: string })._catatan).toBeDefined();
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).premiumSampai).toBeNull();
  });
  it("FR-PKT-003: signature tidak cocok → 401 dan tidak dicatat", async () => {
    const r = await kirimWebhook(payload("LYNK-B1"), "0".repeat(64));
    expect(r.status).toBe(401);
    expect(await db.transaksiLynk.count()).toBe(0);
  });
  it("FR-PKT-003: idempoten berdasarkan message_id", async () => {
    expect((await kirimWebhook(payload("LYNK-C1"))).status).toBe(200);
    expect((await kirimWebhook(payload("LYNK-C1"))).status).toBe(200);
    expect(await db.transaksiLynk.count()).toBe(1);
  });
  it("FR-PKT-003: respons ≤ 3 detik", async () => {
    const t0 = Date.now();
    await kirimWebhook(payload("LYNK-D1"));
    expect(Date.now() - t0).toBeLessThan(3000);
  });
});

describe("FR-PKT-004 Klaim Nomor Transaksi", () => {
  it("FR-PKT-004: GRT → Premium 12 bulan sejak klaim; spasi dipangkas; pesan berhasil", async () => {
    const { user } = await buatPeserta();
    await kirimWebhook(payload("LYNK-E1"));
    const sekarang = dariWita(2026, 11, 1, 10, 0);
    const r = await klaimTransaksi(user.id, "  LYNK-E1  ", { sekarang });
    expect(r).toEqual({ ok: true, premiumSampai: dariWita(2027, 11, 1, 23, 59), pesan: "Paket Premium aktif s.d. 1 Desember 2027." });
    const t = await db.transaksiLynk.findUniqueOrThrow({ where: { refId: "LYNK-E1" } });
    expect(t).toMatchObject({ status: "DIKLAIM", diklaimOlehId: user.id });
  });
  it("FR-PKT-004/RB-PKT-002: PRM → diperpanjang 12 bulan dari tanggal berakhir saat ini", async () => {
    const { user } = await buatPeserta({ premiumSampai: dariWita(2027, 2, 15, 23, 59) });
    await kirimWebhook(payload("LYNK-F1"));
    const r = await klaimTransaksi(user.id, "LYNK-F1", { sekarang: dariWita(2026, 11, 1, 10, 0) });
    expect(r.ok && r.premiumSampai.toISOString()).toBe(dariWita(2028, 2, 15, 23, 59).toISOString());
  });
  it("FR-PKT-004: pesan gagal: belum diterima, sudah diklaim, nominal kurang", async () => {
    const a = await buatPeserta();
    const b = await buatPeserta();
    expect(await klaimTransaksi(a.user.id, "TIDAK-ADA")).toEqual({ ok: false, pesan: "Nomor transaksi belum kami terima. Jika Anda baru saja membayar, tunggu 5 menit lalu coba lagi." });
    await kirimWebhook(payload("LYNK-G1"));
    await klaimTransaksi(a.user.id, "LYNK-G1");
    expect(await klaimTransaksi(b.user.id, "LYNK-G1")).toEqual({ ok: false, pesan: "Nomor transaksi ini sudah diklaim. Jika ini pembelian Anda, hubungi kami di email bantuan." });
    await kirimWebhook(payload("LYNK-G2", 40000));
    expect(await klaimTransaksi(b.user.id, "LYNK-G2")).toEqual({ ok: false, pesan: "Nominal transaksi tidak sesuai harga paket. Hubungi kami di email bantuan." });
  });
  it("FR-PKT-004/NFR-003: 5 klaim gagal per jam → terkunci", async () => {
    const { user } = await buatPeserta();
    await kirimWebhook(payload("LYNK-H1"));
    for (let i = 0; i < 4; i++) expect((await klaimTransaksi(user.id, `SALAH-${i}`)).ok).toBe(false);
    expect(await klaimTransaksi(user.id, "SALAH-5")).toMatchObject({ ok: false, terkunci: true });
    expect(await klaimTransaksi(user.id, "LYNK-H1")).toEqual({ ok: false, pesan: "Terlalu banyak percobaan. Coba lagi dalam 1 jam.", terkunci: true });
  });
  it("RB-AUT-002: email belum terverifikasi tidak bisa mengklaim", async () => {
    const { user } = await buatPeserta({ verified: false });
    await kirimWebhook(payload("LYNK-I1"));
    expect(await klaimTransaksi(user.id, "LYNK-I1")).toEqual({ ok: false, pesan: "Verifikasi email Anda untuk melanjutkan." });
  });
  it("RB-PKT-001: klaim bersamaan pada refId yang sama hanya berhasil sekali", async () => {
    const peserta = await Promise.all([...Array(6)].map(() => buatPeserta()));
    await kirimWebhook(payload("LYNK-J1"));
    const hasil = await Promise.all(peserta.map((p) => klaimTransaksi(p.user.id, "LYNK-J1")));
    expect(hasil.filter((h) => h.ok)).toHaveLength(1);
    expect(await db.user.count({ where: { premiumSampai: { not: null } } })).toBe(1);
  });
  it("RB-PKT-002: dua klaim bersamaan di akun yang sama menambah tepat 24 bulan", async () => {
    const { user } = await buatPeserta();
    await kirimWebhook(payload("LYNK-K1"));
    await kirimWebhook(payload("LYNK-K2"));
    const sekarang = dariWita(2026, 11, 1, 10, 0);
    await Promise.all([klaimTransaksi(user.id, "LYNK-K1", { sekarang }), klaimTransaksi(user.id, "LYNK-K2", { sekarang })]);
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).premiumSampai?.toISOString()).toBe(dariWita(2028, 11, 1, 23, 59).toISOString());
  });
});

describe("FR-PKT-006/007/008 Admin", () => {
  it("FR-PKT-007: klaim manual berlaku sama dengan FR-PKT-004, email tidak terdaftar ditolak, tercatat audit", async () => {
    const admin = await buatAdmin();
    const { user } = await buatPeserta({ email: "beli@contoh.id" });
    await kirimWebhook(payload("LYNK-L1"));
    const t = await db.transaksiLynk.findUniqueOrThrow({ where: { refId: "LYNK-L1" } });
    expect(await klaimManual(admin.user.id, t.id, "tidakada@contoh.id")).toEqual({ ok: false, pesan: "Akun dengan email ini tidak ditemukan." });
    expect((await klaimManual(admin.user.id, t.id, "BELI@contoh.id")).ok).toBe(true);
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).premiumSampai).not.toBeNull();
    expect(await db.auditLog.count({ where: { aksi: "KLAIM_MANUAL" } })).toBe(1);
  });
  it("FR-PKT-007: Batalkan Klaim → masa aktif −12 bulan, transaksi kembali Belum Diklaim", async () => {
    const admin = await buatAdmin();
    const { user } = await buatPeserta({ premiumSampai: dariWita(2027, 5, 1, 23, 59) });
    await kirimWebhook(payload("LYNK-M1"));
    await klaimTransaksi(user.id, "LYNK-M1", { sekarang: dariWita(2026, 11, 1, 10, 0) });
    const t = await db.transaksiLynk.findUniqueOrThrow({ where: { refId: "LYNK-M1" } });
    expect(await batalkanKlaim(admin.user.id, t.id)).toEqual({ ok: true });
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).premiumSampai?.toISOString()).toBe(dariWita(2027, 5, 1, 23, 59).toISOString());
    expect(await db.transaksiLynk.findUniqueOrThrow({ where: { id: t.id } })).toMatchObject({ status: "BELUM_DIKLAIM", diklaimOlehId: null });
    expect(await db.auditLog.count({ where: { aksi: "BATALKAN_KLAIM" } })).toBe(1);
  });
  it("FR-PKT-006: pencarian nomor/email, filter status, ringkasan bulan ini", async () => {
    const { user } = await buatPeserta({ email: "x@contoh.id" });
    await kirimWebhook(payload("LYNK-N1"));
    await kirimWebhook(payload("LYNK-N2", 60000));
    await klaimTransaksi(user.id, "LYNK-N1");
    await db.transaksiLynk.update({ where: { refId: "LYNK-N2" }, data: { diterimaAt: new Date(Date.now() - 25 * 3_600_000) } });
    expect((await daftarTransaksi({ q: "n2" })).baris.map((b) => b.refId)).toEqual(["LYNK-N2"]);
    expect((await daftarTransaksi({ q: "x@contoh" })).baris.map((b) => b.refId)).toEqual(["LYNK-N1"]);
    expect((await daftarTransaksi({ status: "belum" })).total).toBe(1);
    expect((await daftarTransaksi({ lama: true })).total).toBe(1);
    const r = await ringkasanTransaksi();
    expect(r.lama).toBe(1);
    expect(r.bulanIni).toBeGreaterThanOrEqual(1);
  });
  it("FR-PKT-008: harga > 0 dan URL harus diawali https://lynk.id/", async () => {
    const admin = await buatAdmin();
    expect((await simpanPengaturan(admin.user.id, { harga: 0, urlProdukLynk: "https://lynk.id/a" })).ok).toBe(false);
    expect(await simpanPengaturan(admin.user.id, { harga: 50000, urlProdukLynk: "https://evil.com/lynk.id/" })).toMatchObject({ ok: false, field: "urlProdukLynk" });
    expect(await simpanPengaturan(admin.user.id, { harga: "75000", urlProdukLynk: "https://lynk.id/asnkeren/premium" })).toEqual({ ok: true });
    expect((await db.pengaturanPaket.findUniqueOrThrow({ where: { id: 1 } })).harga).toBe(75000);
  });
});

describe("FR-PKT-005 Pengingat & berakhirnya masa aktif", () => {
  it("FR-PKT-005: email 7 dan 1 hari sebelum berakhir, sekali saja", async () => {
    const sampai = dariWita(2027, 0, 10, 23, 59);
    await buatPeserta({ email: "ingat@contoh.id", premiumSampai: sampai });
    expect(await kirimPengingatMasaAktif(dariWita(2027, 0, 2, 0, 5))).toBe(0);
    expect(await kirimPengingatMasaAktif(dariWita(2027, 0, 3, 0, 5))).toBe(1);
    expect(await kirimPengingatMasaAktif(dariWita(2027, 0, 3, 0, 6))).toBe(0);
    expect(await kirimPengingatMasaAktif(dariWita(2027, 0, 9, 0, 5))).toBe(1);
    expect(terkirim.filter((e) => e.subjek.startsWith("Paket Premium")).map((e) => e.subjek)).toEqual(["Paket Premium ASN Keren berakhir dalam 7 hari", "Paket Premium ASN Keren berakhir dalam 1 hari"]);
  });
});
