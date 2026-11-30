import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { db } from "@/lib/db";
import { buatXlsx } from "@/lib/impor-soal";
import { KOLOM_FORMASI } from "@/lib/impor-formasi";
import { aktifkanPeriode, buatPeriode, cariFormasi, imporFormasi, opsiFilterFormasi, periksaFileFormasi } from "@/server/frm/layanan";
import { buatAdmin, kosongkanDb } from "./bantu";

let adminId = "";
beforeEach(async () => {
  await kosongkanDb();
  adminId = (await buatAdmin()).user.id;
});

const baris = (instansi: string, kualifikasi: string, provinsi = "Bali", jenjang = "S1/D4", jumlah = "2") => [instansi, "Analis", jenjang, kualifikasi, provinsi, "Kota", "Umum", jumlah];

async function siapPeriode(rows: string[][], aktif = true) {
  const p = await buatPeriode(adminId, { nama: "CPNS 2026", sumberUrl: "https://sscasn.bkn.go.id" });
  const id = p.ok ? p.id : "";
  const cek = await periksaFileFormasi("f.xlsx", await buatXlsx(KOLOM_FORMASI, rows));
  if (!cek.ok) throw new Error(cek.pesan);
  await imporFormasi(adminId, id, cek.hasil, false);
  if (aktif) await aktifkanPeriode(adminId, id);
  return { id, hasil: cek.hasil };
}

describe("FR-FRM-002 Impor Formasi", () => {
  it("FR-FRM-002: hanya baris valid diimpor; file bukan .xlsx atau > 20 MB ditolak", async () => {
    const { id, hasil } = await siapPeriode([baris("A", "S1 Hukum"), baris("B", "S1 Teknik", "Bali", "S3"), baris("C", "D3 Akuntansi", "Bali", "D3", "0")]);
    expect(hasil.map((h) => h.status)).toEqual(["Valid", "Error", "Error"]);
    expect(await db.formasi.count({ where: { periodeId: id } })).toBe(1);
    expect(await periksaFileFormasi("f.csv", Buffer.from("x"))).toEqual({ ok: false, pesan: "File harus .xlsx, maksimal 20 MB." });
    expect((await periksaFileFormasi("f.xlsx", Buffer.alloc(20 * 1024 * 1024 + 1))).ok).toBe(false);
  });
  it("FR-FRM-002: impor ulang ke periode berisi data perlu konfirmasi, lalu mengganti seluruh data", async () => {
    const { id } = await siapPeriode([baris("A", "S1 Hukum"), baris("B", "S1 Hukum")]);
    const cek = await periksaFileFormasi("f.xlsx", await buatXlsx(KOLOM_FORMASI, [baris("Z", "S2 Ekonomi", "Aceh", "S2")]));
    if (!cek.ok) throw new Error();
    expect(await imporFormasi(adminId, id, cek.hasil, false)).toEqual({ ok: false, perluKonfirmasi: true, pesan: "Ganti data formasi periode ini?" });
    expect(await db.formasi.count({ where: { periodeId: id } })).toBe(2);
    expect(await imporFormasi(adminId, id, cek.hasil, true)).toEqual({ ok: true, jumlah: 1 });
    expect((await db.formasi.findMany({ where: { periodeId: id } })).map((f) => f.instansi)).toEqual(["Z"]);
  });
  it("FR-FRM-002: satu periode Aktif dipakai di /formasi", async () => {
    const a = await siapPeriode([baris("A", "S1 Hukum")]);
    const b = await siapPeriode([baris("B", "S1 Hukum")], false);
    expect((await cariFormasi({})).periode?.id).toBe(a.id);
    await aktifkanPeriode(adminId, b.id);
    expect((await cariFormasi({})).baris.map((f) => f.instansi)).toEqual(["B"]);
    expect(await db.periodeFormasi.count({ where: { aktif: true } })).toBe(1);
  });
});

describe("FR-FRM-001 Pencarian Formasi", () => {
  it("FR-FRM-001: tanpa periode aktif → data belum tersedia", async () => {
    expect(await cariFormasi({ q: "hukum" })).toEqual({ periode: null, total: 0, baris: [] });
  });
  it("FR-FRM-001: pencarian sebagian kata kualifikasi (tanpa membedakan huruf) dan filter jenjang/instansi/provinsi/jenis", async () => {
    await siapPeriode([
      baris("Kementerian A", "S1 Ilmu Hukum"),
      baris("Kementerian B", "S1 Hukum Tata Negara", "Aceh"),
      baris("Pemda C", "D3 Akuntansi", "Bali", "D3"),
      baris("Pemda D", "SMA/SMK Sederajat", "Papua", "SMA/SMK"),
    ]);
    expect((await cariFormasi({ q: "huk" })).total).toBe(2);
    expect((await cariFormasi({ q: "HUKUM tata" })).baris.map((f) => f.instansi)).toEqual(["Kementerian B"]);
    expect((await cariFormasi({ jenjang: "D3" })).baris.map((f) => f.instansi)).toEqual(["Pemda C"]);
    expect((await cariFormasi({ q: "hukum", provinsi: "Bali" })).total).toBe(1);
    expect((await cariFormasi({ instansi: "Pemda D" })).total).toBe(1);
    expect((await cariFormasi({ jenis: "Khusus" })).total).toBe(0);
    const o = await opsiFilterFormasi();
    expect(o.provinsi).toEqual(["Aceh", "Bali", "Papua"]);
    expect(o.jenis).toEqual(["Umum"]);
  });
  it("FR-FRM-001: paginasi 20", async () => {
    await siapPeriode(Array.from({ length: 25 }, (_, i) => baris(`Instansi ${String(i).padStart(2, "0")}`, "S1 Hukum")));
    expect((await cariFormasi({ halaman: 1 })).baris).toHaveLength(20);
    expect((await cariFormasi({ halaman: 2 })).baris).toHaveLength(5);
  });
  it("FR-FRM-001: index pg_trgm tersedia untuk kolom kualifikasi", async () => {
    const r = await db.$queryRaw<{ indexname: string }[]>`SELECT indexname FROM pg_indexes WHERE tablename = 'Formasi' AND indexdef ILIKE '%gin_trgm_ops%'`;
    expect(r.map((x) => x.indexname)).toContain("Formasi_kualifikasi_trgm");
  });
});
