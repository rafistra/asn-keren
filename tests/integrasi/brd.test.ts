import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { readFileSync } from "node:fs";
import { FAQ } from "@/content/faq";
import { db } from "@/lib/db";
import { bacaDokumenLegal } from "@/lib/legal";
import { dariWita } from "@/lib/waktu";
import { buatPaketUji } from "@/prisma/data-uji";
import { dataDasbor, namaDepan } from "@/server/brd/layanan";
import { infoTerbaru } from "@/server/inf/layanan";
import { akhiriSesi, mulaiSesi } from "@/server/try/layanan";
import { buatPeserta, kosongkanDb } from "./bantu";

beforeEach(kosongkanDb);

describe("FR-BRD-003 Dasbor Peserta", () => {
  it("FR-BRD-003: sapaan nama depan, kartu tryout berjalan, skor terakhir, dan maks. 3 tryout yang belum dikerjakan", async () => {
    const p = [];
    for (const i of [1, 2, 3, 4]) p.push(await buatPaketUji(db, `P${i}`, "GRATIS", { urutan: i }));
    const { user } = await buatPeserta({ nama: "Dinda Lestari" });
    expect(namaDepan(user.name)).toBe("Dinda");
    let d = await dataDasbor(user);
    expect(d.skorTerakhir).toBeNull();
    expect(d.untukAnda.map((x) => x.nama)).toEqual(["P1", "P2", "P3"]);

    const s1 = await mulaiSesi(user, p[0].id);
    await akhiriSesi(user.id, s1.ok ? s1.sesiId : "");
    await mulaiSesi(user, p[1].id);
    d = await dataDasbor(user);
    expect(d.berjalan).toMatchObject({ nama: "P2", paketId: p[1].id, terjawab: 0 });
    expect(d.berjalan!.sisaMs).toBeGreaterThan(99 * 60_000);
    expect(d.skorTerakhir).toMatchObject({ nama: "P1", total: 0, memenuhiPg: false });
    expect(d.skorTerakhir!.subtes.map((x) => [x.subtes, x.pg])).toEqual([["TWK", 65], ["TIU", 80], ["TKP", 166]]);
    expect(d.untukAnda.map((x) => x.nama)).toEqual(["P3", "P4"]);
  });

  it("FR-BRD-003/RB-AUT-002: email belum terverifikasi → banner verifikasi", async () => {
    const { user } = await buatPeserta({ verified: false });
    expect((await dataDasbor(user)).belumVerifikasi).toBe(true);
  });
});

describe("FR-BRD-004 Status Paket di Dasbor", () => {
  it("FR-BRD-004: GRT → Paket Gratis; PRM → Premium aktif s.d.; banner bila ≤ 7 hari; kembali GRT setelah berakhir", async () => {
    const { user } = await buatPeserta();
    expect(await dataDasbor(user)).toMatchObject({ premium: false, premiumSampai: null, bannerMasaAktif: null });
    const sampai = dariWita(2027, 0, 10, 23, 59);
    const prm = await db.user.update({ where: { id: user.id }, data: { premiumSampai: sampai } });
    expect(await dataDasbor(prm, dariWita(2026, 11, 20, 9, 0))).toMatchObject({ premium: true, bannerMasaAktif: null });
    expect(await dataDasbor(prm, dariWita(2027, 0, 3, 9, 0))).toMatchObject({ premium: true, bannerMasaAktif: 7 });
    expect(await dataDasbor(prm, dariWita(2027, 0, 10, 20, 0))).toMatchObject({ premium: true, bannerMasaAktif: 0 });
    expect(await dataDasbor(prm, dariWita(2027, 0, 11, 0, 1))).toMatchObject({ premium: false, premiumSampai: null, bannerMasaAktif: null });
  });

  it("FR-BRD-004: paket Premium terkunci untuk GRT di daftar Tryout untuk Anda", async () => {
    await buatPaketUji(db, "Prem", "PREMIUM");
    const { user } = await buatPeserta();
    expect((await dataDasbor(user)).untukAnda[0]).toMatchObject({ jenis: "PREMIUM", terkunci: true });
  });
});

describe("FR-BRD-001/002 Beranda & Legal", () => {
  it("FR-BRD-001: FAQ berisi 6 pertanyaan dari content/faq.md tanpa perubahan teks", () => {
    const md = readFileSync("content/faq.md", "utf8");
    expect(FAQ).toHaveLength(6);
    for (const f of FAQ) {
      expect(md).toContain(`. ${f.tanya}\n`);
      expect(md).toContain(f.jawab);
    }
    expect(FAQ[0].tanya).toBe("Apakah tryout gratisnya benar-benar gratis?");
  });

  it("FR-BRD-001: Info Rekrutmen Terbaru = 3 info Tayang terbaru", async () => {
    for (let i = 1; i <= 4; i++) {
      await db.infoRekrutmen.create({
        data: { judul: `Info ${i}`, slug: `info-${i}`, kategori: "PENGUMUMAN", ringkasan: "r", isi: "<p>x</p>", sumberUrl: "https://bkn.go.id", status: "TAYANG", terbitAt: new Date(2026, 10, i) },
      });
    }
    await db.infoRekrutmen.create({ data: { judul: "Draf", slug: "draf", kategori: "TIPS", ringkasan: "r", isi: "<p>x</p>", sumberUrl: "https://bkn.go.id" } });
    expect((await infoTerbaru(3)).map((i) => i.judul)).toEqual(["Info 4", "Info 3", "Info 2"]);
  });

  it("FR-BRD-002: dokumen legal dirender dari Markdown; placeholder email & domain diisi dari env, sisanya tetap", async () => {
    const sk = await bacaDokumenLegal("syarat-ketentuan");
    expect(sk.judul).toBe("Syarat & Ketentuan");
    expect(sk.berlakuSejak).toBe("[TANGGAL BERLAKU]");
    expect(sk.html).toContain("<h2>1. Tentang Layanan</h2>");
    expect(sk.html).toContain("bantuan@localhost");
    expect(sk.html).toContain("localhost:3000");
    expect(sk.html).not.toContain("[EMAIL BANTUAN]");
    expect(sk.html).toContain("[NAMA PEMILIK / BADAN USAHA]");
    expect(sk.html).toMatch(/Paket Premium/);
    const kp = await bacaDokumenLegal("kebijakan-privasi");
    expect(kp.html).toContain("privasi@localhost");
    expect(kp.html).toContain("3 × 24 jam");
  });
});
