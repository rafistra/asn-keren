import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { db } from "@/lib/db";
import { siapkanAturanDanTopik } from "@/prisma/data-uji";
import { eksporDataPeserta, hapusAkunPeserta } from "@/server/aut/admin";
import { ambilBab, daftarBab, progresPerSubtes, ubahSelesai } from "@/server/mdl/layanan";
import { buatAdmin, buatPeserta, kosongkanDb } from "./bantu";

beforeEach(kosongkanDb);
const PREMIUM = () => new Date(Date.now() + 30 * 86_400_000);

async function bab(n: number, subtes: "TWK" | "TIU" = "TWK") {
  const { topikPer } = await siapkanAturanDanTopik(db);
  const ids: string[] = [];
  for (let i = 1; i <= n; i++) {
    const b = await db.babModul.create({
      data: { subtes, topikId: topikPer(subtes)[0].id, judul: `Bab ${subtes} ${i}`, slug: `bab-${subtes.toLowerCase()}-${i}`, ringkasan: `Ringkasan ${i}.`, isi: `<p>Isi rahasia ${i}</p>`, estimasiMenit: 12, status: "TAYANG", urutan: i },
    });
    ids.push(b.id);
  }
  return ids;
}

describe("FR-MDL-001 Daftar Modul Belajar", () => {
  it("FR-MDL-001: bab Tayang per subtes berurutan; Draf tidak tampil", async () => {
    const [b1] = await bab(3);
    await db.babModul.update({ where: { id: b1 }, data: { status: "DRAF" } });
    const { user } = await buatPeserta();
    const d = await daftarBab(user, "TWK");
    expect(d.bab.map((x) => [x.nomor, x.judul])).toEqual([[1, "Bab TWK 2"], [2, "Bab TWK 3"]]);
    expect((await daftarBab(user, "TIU")).bab).toEqual([]);
  });
  it("FR-MDL-001: GRT melihat daftar tanpa progres (terkunci); PRM melihat tanda Selesai dan progres", async () => {
    const [b1] = await bab(2);
    const { user } = await buatPeserta({ premiumSampai: PREMIUM() });
    await ubahSelesai(user, b1, true);
    const d = await daftarBab(user, "TWK");
    expect(d.premium).toBe(true);
    expect(d.bab[0].selesai).toBe(true);
    expect((await progresPerSubtes(user.id)).find((p) => p.subtes === "TWK")).toEqual({ subtes: "TWK", total: 2, selesai: 1 });
    const grt = await db.user.update({ where: { id: user.id }, data: { premiumSampai: null } });
    const g = await daftarBab(grt, "TWK");
    expect(g.premium).toBe(false);
    expect(g.bab.every((x) => !x.selesai)).toBe(true);
  });
});

describe("FR-MDL-002 Materi Bab", () => {
  it("FR-MDL-002: GRT hanya menerima judul & ringkasan (isi tidak dikirim); PRM menerima isi dan navigasi bab", async () => {
    await bab(3);
    const { user } = await buatPeserta();
    const g = await ambilBab(user, "bab-twk-2");
    expect(g?.terbuka).toBe(false);
    expect(g?.bab.isi).toBeNull();
    expect(JSON.stringify(g)).not.toContain("Isi rahasia");
    const prm = await db.user.update({ where: { id: user.id }, data: { premiumSampai: PREMIUM() } });
    const p = await ambilBab(prm, "bab-twk-2");
    expect(p?.bab.isi).toContain("Isi rahasia 2");
    expect(p?.sebelumnya?.slug).toBe("bab-twk-1");
    expect(p?.berikutnya?.slug).toBe("bab-twk-3");
    expect((await ambilBab(prm, "bab-twk-1"))?.sebelumnya).toBeNull();
    expect((await ambilBab(prm, "bab-twk-3"))?.berikutnya).toBeNull();
  });
  it("FR-MDL-002/RB-KON-001: bab Draf → tidak ditemukan untuk peserta, bisa dipratinjau Admin", async () => {
    const [b1] = await bab(1);
    await db.babModul.update({ where: { id: b1 }, data: { status: "DRAF" } });
    const { user } = await buatPeserta({ premiumSampai: PREMIUM() });
    expect(await ambilBab(user, "bab-twk-1")).toBeNull();
    const admin = await buatAdmin();
    expect((await ambilBab(admin.user, "bab-twk-1", { pratinjauAdmin: true }))?.bab.isi).toContain("Isi rahasia");
  });
});

describe("FR-MDL-003 Tandai Selesai", () => {
  it("FR-MDL-003: hanya PRM; bisa dibatalkan; progres tersimpan setelah Premium berakhir dan tampil lagi saat aktif kembali", async () => {
    const [b1] = await bab(1);
    const g = await buatPeserta();
    expect((await ubahSelesai(g.user, b1, true)).ok).toBe(false);
    const { user } = await buatPeserta({ premiumSampai: PREMIUM() });
    expect(await ubahSelesai(user, b1, true)).toEqual({ ok: true, selesai: true });
    expect(await ubahSelesai(user, b1, false)).toEqual({ ok: true, selesai: false });
    await ubahSelesai(user, b1, true);
    const habis = await db.user.update({ where: { id: user.id }, data: { premiumSampai: new Date(Date.now() - 1000) } });
    expect(await db.progresBab.count({ where: { userId: user.id } })).toBe(1);
    expect((await daftarBab(habis, "TWK")).bab[0].selesai).toBe(false);
    const aktif = await db.user.update({ where: { id: user.id }, data: { premiumSampai: PREMIUM() } });
    expect((await daftarBab(aktif, "TWK")).bab[0].selesai).toBe(true);
  });
});

describe("FR-AUT-013 data modul & tryout", () => {
  it("FR-AUT-013: ekspor memuat sesi tryout, jawaban, dan progres modul; hapus akun menghapus progres", async () => {
    const [b1] = await bab(1);
    const admin = await buatAdmin();
    const { user, email } = await buatPeserta({ premiumSampai: PREMIUM() });
    await ubahSelesai(user, b1, true);
    const data = (await eksporDataPeserta(admin.user.id, user.id)) as Record<string, unknown>;
    expect(data).toHaveProperty("sesiTryout");
    expect(data.progresModul).toEqual([expect.objectContaining({ slug: "bab-twk-1" })]);
    await hapusAkunPeserta(admin.user.id, user.id, email);
    expect(await db.progresBab.count({ where: { userId: user.id } })).toBe(0);
  });
});
