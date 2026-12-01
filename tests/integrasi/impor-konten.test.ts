import { cp, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { siapkanAturanDanTopik } from "@/prisma/data-uji";
import { prosesBatch } from "@/server/kon/impor-konten";
import { buatAdmin, kosongkanDb } from "./bantu";

// Batch contoh di repo (bahan/contoh) dipakai sebagai fixture: 4 soal (TWK, TIU tabel, TIU figural bergambar, TKP) dan 1 bab.
let unggahan: string;
let batch: string;

beforeAll(async () => {
  unggahan = await mkdtemp(path.join(tmpdir(), "unggah-"));
  process.env.UPLOAD_DIR = unggahan;
});
afterAll(async () => {
  await rm(unggahan, { recursive: true, force: true });
});
beforeEach(async () => {
  await kosongkanDb();
  await siapkanAturanDanTopik(db);
  batch = await mkdtemp(path.join(tmpdir(), "batch-"));
  await cp("bahan/contoh", batch, { recursive: true });
});

describe("Impor konten dari folder batch", () => {
  it("mode periksa tidak menulis apa pun", async () => {
    const h = await prosesBatch(batch, { adminId: null });
    expect(h.map((x) => x.status)).toEqual(["siap", "siap", "siap", "siap", "siap"]);
    expect(await db.soal.count()).toBe(0);
    expect(await db.babModul.count()).toBe(0);
    expect(await readdir(unggahan)).toHaveLength(0);
  });

  it("mengimpor soal dan bab sebagai Draf, lengkap dengan gambar, tabel, kunci, dan bobot", async () => {
    const { user } = await buatAdmin();
    const h = await prosesBatch(batch, { adminId: user.id });
    expect(h.every((x) => x.status === "diimpor")).toBe(true);

    const soal = await db.soal.findMany({ include: { opsi: { orderBy: { label: "asc" } }, topik: true } });
    expect(soal).toHaveLength(4);
    expect(soal.every((s) => s.status === "DRAF")).toBe(true);

    const figural = soal.find((s) => s.topik.nama === "Figural")!;
    expect(figural.teks).toMatch(/<img src="\/uploads\/[a-f0-9]{32}\.png" alt="Empat kotak/);
    expect(figural.opsi.every((o) => /^\/uploads\/[a-f0-9]{32}\.png$/.test(o.gambar ?? ""))).toBe(true);
    expect(figural.opsi.find((o) => o.isKunci)?.label).toBe("D");
    // 6 gambar unik untuk soal figural.
    expect(await readdir(unggahan)).toHaveLength(6);

    expect(soal.find((s) => s.topik.nama === "Numerik")!.teks).toContain("<table>");
    expect(soal.find((s) => s.subtes === "TKP")!.opsi.map((o) => o.bobot)).toEqual([1, 2, 4, 5, 3]);

    const bab = await db.babModul.findFirstOrThrow();
    expect(bab).toMatchObject({ slug: "pancasila-sebagai-dasar-negara", status: "DRAF" });
    expect(bab.isi).toContain('<div class="contoh-soal">');

    const audit = await db.auditLog.count({ where: { adminId: user.id, aksi: "IMPOR_KONTEN" } });
    expect(audit).toBe(5);
  });

  it("aman dijalankan ulang: berkas yang sama dilewati, berkas yang diperbaiki diimpor", async () => {
    const { user } = await buatAdmin();
    await writeFile(path.join(batch, "soal", "rusak.md"), "---\nsubtes: TWK\ntopik: Pancasila\n---\n\n## Soal\n\nTanpa kunci\n\n## Opsi\n\nA. a\nB. b\nC. c\nD. d\nE. e\n\n## Pembahasan\n\np\n");
    const awal = await prosesBatch(batch, { adminId: user.id });
    expect(awal.find((x) => x.berkas.endsWith("rusak.md"))).toMatchObject({ status: "error", pesan: ["TWK: kunci wajib A–E"] });
    expect(await db.soal.count()).toBe(4);

    await writeFile(path.join(batch, "soal", "rusak.md"), "---\nsubtes: TWK\ntopik: Pancasila\nkunci: A\n---\n\n## Soal\n\nSudah ada kunci\n\n## Opsi\n\nA. a\nB. b\nC. c\nD. d\nE. e\n\n## Pembahasan\n\np\n");
    const ulang = await prosesBatch(batch, { adminId: user.id });
    expect(ulang.filter((x) => x.status === "dilewati")).toHaveLength(5);
    expect(ulang.find((x) => x.berkas.endsWith("rusak.md"))?.status).toBe("diimpor");
    expect(await db.soal.count()).toBe(5);
    expect(await db.babModul.count()).toBe(1);
  });

  it("menolak topik tak dikenal, gambar hilang, dan gambar di luar folder batch", async () => {
    await writeFile(
      path.join(batch, "soal", "x.md"),
      "---\nsubtes: TIU\ntopik: Tidak Ada\nkunci: A\n---\n\n## Soal\n\n![a](../gambar/hilang.png) ![b](../../luar.png)\n\n## Opsi\n\nA. a\nB. b\nC. c\nD. d\nE. e\n\n## Pembahasan\n\np\n",
    );
    const h = (await prosesBatch(batch, { adminId: null })).find((x) => x.berkas.endsWith("x.md"))!;
    expect(h.status).toBe("error");
    expect(h.pesan).toEqual(["gambar ../gambar/hilang.png: file tidak ditemukan", "gambar ../../luar.png: berada di luar folder batch"]);

    await writeFile(path.join(batch, "soal", "x.md"), "---\nsubtes: TIU\ntopik: Tidak Ada\nkunci: A\n---\n\n## Soal\n\nt\n\n## Opsi\n\nA. a\nB. b\nC. c\nD. d\nE. e\n\n## Pembahasan\n\np\n");
    const t = (await prosesBatch(batch, { adminId: null })).find((x) => x.berkas.endsWith("x.md"))!;
    expect(t.pesan[0]).toContain('topik "Tidak Ada" tidak ada di subtes TIU');
  });

  it("memperingatkan soal yang teksnya sama dengan bank soal, tanpa menolaknya", async () => {
    const { user } = await buatAdmin();
    await prosesBatch(batch, { adminId: user.id });
    const asli = await readFile(path.join(batch, "soal", "twk-pancasila-001.md"), "utf8");
    await writeFile(path.join(batch, "soal", "salinan.md"), asli.replace("kunci: B", "kunci: C"));
    const h = (await prosesBatch(batch, { adminId: null })).find((x) => x.berkas.endsWith("salinan.md"))!;
    expect(h.status).toBe("siap");
    expect(h.peringatan[0]).toMatch(/^teks sama dengan soal #\d+ di bank soal$/);
  });
});
