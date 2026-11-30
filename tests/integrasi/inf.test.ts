import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { db } from "@/lib/db";
import { daftarInfo, daftarInfoAdmin, detailInfo, hapusInfo, jadwalTerdekat, simpanInfo } from "@/server/inf/layanan";
import { buatAdmin, kosongkanDb } from "./bantu";

let adminId = "";
beforeEach(async () => {
  await kosongkanDb();
  adminId = (await buatAdmin()).user.id;
});

const dasar = { judul: "Pendaftaran CPNS 2026 dibuka", slug: "pendaftaran-cpns-2026", kategori: "PENGUMUMAN", ringkasan: "Ringkas.", isi: "<p>Isi</p>", sumberUrl: "https://sscasn.bkn.go.id" };

describe("FR-INF-003 Kelola Info Rekrutmen", () => {
  it("FR-INF-003: validasi field (judul ≤ 120, ringkasan ≤ 160, URL wajib, tanggal acara wajib untuk Jadwal, slug unik)", async () => {
    expect((await simpanInfo(adminId, null, { ...dasar, judul: "x".repeat(121) }, false)).ok).toBe(false);
    expect((await simpanInfo(adminId, null, { ...dasar, ringkasan: "x".repeat(161) }, false)).ok).toBe(false);
    expect(await simpanInfo(adminId, null, { ...dasar, sumberUrl: "bukan url" }, false)).toMatchObject({ ok: false, field: "sumberUrl" });
    expect(await simpanInfo(adminId, null, { ...dasar, kategori: "JADWAL" }, false)).toEqual({ ok: false, field: "tanggalAcara", pesan: "Tanggal Acara wajib diisi untuk kategori Jadwal." });
    expect((await simpanInfo(adminId, null, dasar, false)).ok).toBe(true);
    expect(await simpanInfo(adminId, null, { ...dasar, judul: "Lain" }, false)).toEqual({ ok: false, field: "slug", pesan: "Slug sudah dipakai info lain." });
  });
  it("FR-INF-003: Tanggal Terbit terisi saat pertama kali ditayangkan dan tidak berubah setelahnya", async () => {
    const r = await simpanInfo(adminId, null, dasar, false);
    const id = r.ok ? r.id : "";
    expect((await db.infoRekrutmen.findUniqueOrThrow({ where: { id } })).terbitAt).toBeNull();
    const t1 = new Date("2026-12-01T01:00:00Z");
    await simpanInfo(adminId, id, dasar, true, t1);
    await simpanInfo(adminId, id, { ...dasar, ringkasan: "Diubah." }, true, new Date("2026-12-05T01:00:00Z"));
    expect((await db.infoRekrutmen.findUniqueOrThrow({ where: { id } })).terbitAt?.toISOString()).toBe(t1.toISOString());
  });
  it("FR-INF-003: pencarian judul, filter kategori/status, dan hapus", async () => {
    const r = await simpanInfo(adminId, null, dasar, true);
    await simpanInfo(adminId, null, { ...dasar, judul: "Tips belajar TIU", slug: "tips-tiu", kategori: "TIPS" }, false);
    expect((await daftarInfoAdmin({ q: "tips" })).total).toBe(1);
    expect((await daftarInfoAdmin({ kategori: "PENGUMUMAN" })).total).toBe(1);
    expect((await daftarInfoAdmin({ status: "draf" })).baris[0].judul).toBe("Tips belajar TIU");
    await hapusInfo(adminId, r.ok ? r.id : "");
    expect((await daftarInfoAdmin({})).total).toBe(1);
    expect(await db.auditLog.count({ where: { aksi: "HAPUS_INFO" } })).toBe(1);
  });
  it("isi disanitasi sebelum disimpan", async () => {
    const r = await simpanInfo(adminId, null, { ...dasar, isi: '<p>Halo</p><script>alert(1)</script><img src="x" onerror="y">' }, true);
    expect((await db.infoRekrutmen.findUniqueOrThrow({ where: { id: r.ok ? r.id : "" } })).isi).toBe("<p>Halo</p>");
  });
});

describe("FR-INF-001/002 Daftar & Detail", () => {
  it("FR-INF-001: hanya Tayang, urut tanggal terbit terbaru, filter kategori, paginasi 20", async () => {
    for (let i = 0; i < 22; i++) await simpanInfo(adminId, null, { ...dasar, judul: `Info ${i}`, slug: `info-${i}` }, true, new Date(Date.UTC(2026, 10, 1 + i)));
    await simpanInfo(adminId, null, { ...dasar, judul: "Draf", slug: "draf" }, false);
    const h1 = await daftarInfo(undefined, 1);
    expect(h1.total).toBe(22);
    expect(h1.baris).toHaveLength(20);
    expect(h1.baris[0].judul).toBe("Info 21");
    expect((await daftarInfo(undefined, 2)).baris).toHaveLength(2);
    expect((await daftarInfo("TIPS", 1)).total).toBe(0);
  });
  it("FR-INF-001: Jadwal Terdekat = kategori Jadwal dengan tanggal acara di masa depan, maks. 3, urut terdekat", async () => {
    const sekarang = new Date();
    const hari = (n: number) => new Date(sekarang.getTime() + n * 86_400_000).toISOString().slice(0, 10);
    for (const [i, n] of [5, 2, -3, 9, 1].entries()) {
      await simpanInfo(adminId, null, { ...dasar, kategori: "JADWAL", judul: `J${n}`, slug: `j-${i}`, tanggalAcara: hari(n) }, true);
    }
    expect((await jadwalTerdekat(sekarang)).map((j) => j.judul)).toEqual(["J1", "J2", "J5"]);
  });
  it("FR-INF-002: slug tidak ditemukan atau masih Draf → tidak ditemukan", async () => {
    await simpanInfo(adminId, null, dasar, false);
    expect(await detailInfo("pendaftaran-cpns-2026")).toBeNull();
    expect(await detailInfo("tidak-ada")).toBeNull();
    const d = await db.infoRekrutmen.findFirstOrThrow();
    await simpanInfo(adminId, d.id, dasar, true);
    expect((await detailInfo("pendaftaran-cpns-2026"))?.judul).toBe(dasar.judul);
  });
});
