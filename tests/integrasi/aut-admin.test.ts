import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { dariWita } from "@/lib/waktu";
import { daftarPengguna, detailPengguna, eksporDataPeserta, hapusAkunPeserta, metodeMasuk, ubahStatusAkun } from "@/server/aut/admin";
import { layananMasuk } from "@/server/aut/layanan";
import { proxy } from "@/proxy";
import { buatAdmin, buatPeserta, hdr, kosongkanDb, masukSebagai } from "./bantu";

beforeEach(kosongkanDb);

describe("FR-AUT-010 Kelola Pengguna", () => {
  it("FR-AUT-010: kolom metode masuk, status paket, terverifikasi; urut tanggal daftar terbaru", async () => {
    const lama = await buatPeserta({ nama: "Budi Santoso", email: "budi@contoh.id", verified: false });
    await db.user.update({ where: { id: lama.user.id }, data: { createdAt: new Date("2026-01-01") } });
    await buatPeserta({ nama: "Citra Ayu", email: "citra@contoh.id", premiumSampai: dariWita(2099, 0, 5, 23, 59) });
    const { baris, total } = await daftarPengguna({});
    expect(total).toBe(2);
    expect(baris[0].email).toBe("citra@contoh.id");
    expect(baris[0].paket).toBe("Premium s.d. 05-01-2099");
    expect(baris[1].paket).toBe("Gratis");
    expect(baris[1].terverifikasi).toBe(false);
    expect(baris[1].metode).toBe("Email");
    expect(metodeMasuk(["google"])).toBe("Google");
    expect(metodeMasuk(["google", "credential"])).toBe("Keduanya");
  });

  it("FR-AUT-010: pencarian nama/email dan filter Status Paket & Status Akun", async () => {
    await buatPeserta({ nama: "Budi Santoso", email: "budi@contoh.id" });
    const c = await buatPeserta({ nama: "Citra Ayu", email: "citra@contoh.id", premiumSampai: dariWita(2099, 0, 5, 23, 59) });
    await db.user.update({ where: { id: c.user.id }, data: { status: "NONAKTIF" } });
    expect((await daftarPengguna({ q: "SANTO" })).baris.map((b) => b.email)).toEqual(["budi@contoh.id"]);
    expect((await daftarPengguna({ q: "citra@" })).total).toBe(1);
    expect((await daftarPengguna({ paket: "premium" })).baris.map((b) => b.email)).toEqual(["citra@contoh.id"]);
    expect((await daftarPengguna({ paket: "gratis" })).baris.map((b) => b.email)).toEqual(["budi@contoh.id"]);
    expect((await daftarPengguna({ status: "nonaktif" })).total).toBe(1);
    expect((await daftarPengguna({ q: "tidak-ada" })).total).toBe(0);
  });

  it("FR-AUT-010: paginasi 20 item", async () => {
    for (let i = 0; i < 21; i++) await buatPeserta();
    expect((await daftarPengguna({ halaman: 1 })).baris).toHaveLength(20);
    expect((await daftarPengguna({ halaman: 2 })).baris).toHaveLength(1);
  });

  it("FR-AUT-010: panel detail memuat jumlah sesi aktif dan transaksi yang diklaim", async () => {
    const p = await buatPeserta();
    await masukSebagai(p.email, p.sandi);
    await db.transaksiLynk.create({
      data: { refId: "LYNK-AAA111", messageId: "m1", nominal: 50000, payload: {}, status: "DIKLAIM", diklaimOlehId: p.user.id, diklaimAt: new Date() },
    });
    const d = await detailPengguna(p.user.id);
    expect(d?.sesiAktif).toBe(1);
    expect(d?.transaksi.map((t) => t.refId)).toEqual(["LYNK-AAA111"]);
  });
});

describe("FR-AUT-011 Nonaktifkan & Aktifkan Akun", () => {
  it("FR-AUT-011: nonaktifkan → status Nonaktif, semua sesi diakhiri, masa aktif tetap, audit log", async () => {
    const admin = await buatAdmin();
    const p = await buatPeserta({ premiumSampai: dariWita(2099, 0, 5, 23, 59) });
    await masukSebagai(p.email, p.sandi);
    expect(await ubahStatusAkun(admin.user.id, p.user.id, "NONAKTIF")).toEqual({ ok: true });
    const u = await db.user.findUniqueOrThrow({ where: { id: p.user.id } });
    expect(u.status).toBe("NONAKTIF");
    expect(u.premiumSampai).not.toBeNull();
    expect(await db.session.count({ where: { userId: p.user.id } })).toBe(0);
    expect((await layananMasuk({ email: p.email, sandi: p.sandi }, hdr())).ok).toBe(false);
    expect(await db.auditLog.count({ where: { aksi: "NONAKTIFKAN_AKUN", entitasId: p.user.id, adminId: admin.user.id } })).toBe(1);

    expect(await ubahStatusAkun(admin.user.id, p.user.id, "AKTIF")).toEqual({ ok: true });
    expect((await layananMasuk({ email: p.email, sandi: p.sandi }, hdr())).ok).toBe(true);
    expect(await db.auditLog.count({ where: { aksi: "AKTIFKAN_AKUN" } })).toBe(1);
  });

  it("FR-AUT-011: Admin tidak bisa menonaktifkan akunnya sendiri", async () => {
    const admin = await buatAdmin();
    expect((await ubahStatusAkun(admin.user.id, admin.user.id, "NONAKTIF")).ok).toBe(false);
  });
});

describe("FR-AUT-013 Hak Subjek Data", () => {
  it("FR-AUT-013: unduh data berisi akun, status paket, transaksi; tanpa hash kata sandi; tercatat di audit", async () => {
    const admin = await buatAdmin();
    const p = await buatPeserta({ email: "subjek@contoh.id" });
    const data = await eksporDataPeserta(admin.user.id, p.user.id);
    const json = JSON.stringify(data);
    expect(json).toContain("subjek@contoh.id");
    expect(json).not.toContain("argon2");
    expect(data).toHaveProperty("statusPaket");
    expect(data).toHaveProperty("transaksiDiklaim");
    expect(await db.auditLog.count({ where: { aksi: "UNDUH_DATA_PESERTA" } })).toBe(1);
  });

  it("FR-AUT-013: hapus akun hanya jika email cocok; identitas dihapus, transaksi dilepas, sesi diakhiri", async () => {
    const admin = await buatAdmin();
    const p = await buatPeserta({ email: "hapus@contoh.id", nama: "Hapus Saya" });
    await masukSebagai(p.email, p.sandi);
    await db.transaksiLynk.create({
      data: { refId: "LYNK-HAPUS", messageId: "m2", nominal: 50000, payload: {}, status: "DIKLAIM", diklaimOlehId: p.user.id, diklaimAt: new Date() },
    });
    expect((await hapusAkunPeserta(admin.user.id, p.user.id, "salah@contoh.id")).ok).toBe(false);
    expect(await hapusAkunPeserta(admin.user.id, p.user.id, "hapus@contoh.id")).toEqual({ ok: true });
    const u = await db.user.findUniqueOrThrow({ where: { id: p.user.id } });
    expect(u.name).toBe("Peserta");
    expect(u.email).not.toContain("hapus@contoh.id");
    expect(await db.session.count({ where: { userId: p.user.id } })).toBe(0);
    expect(await db.account.count({ where: { userId: p.user.id } })).toBe(0);
    const t = await db.transaksiLynk.findUniqueOrThrow({ where: { refId: "LYNK-HAPUS" } });
    expect(t.diklaimOlehId).toBeNull();
    expect(t.status).toBe("DIKLAIM");
    expect((await daftarPengguna({ q: "Hapus" })).total).toBe(0);
    expect(await db.auditLog.count({ where: { aksi: "HAPUS_AKUN_PESERTA" } })).toBe(1);
  });
});

describe("FR-AUT-012 Proteksi Route per Peran", () => {
  it("FR-AUT-012: route peserta tanpa sesi → /masuk?next=<route asal>", () => {
    const r = proxy(new NextRequest("http://localhost:3000/tryout/abc?tab=gratis"));
    expect(r.status).toBe(307);
    expect(r.headers.get("location")).toBe("http://localhost:3000/masuk?next=%2Ftryout%2Fabc%3Ftab%3Dgratis");
  });
  it("FR-AUT-012: route peserta dengan cookie sesi diteruskan ke halaman (pemeriksaan sesungguhnya di server)", () => {
    const req = new NextRequest("http://localhost:3000/dasbor", { headers: { cookie: "better-auth.session_token=abc.def" } });
    expect(proxy(req).headers.get("location")).toBeNull();
  });
});
