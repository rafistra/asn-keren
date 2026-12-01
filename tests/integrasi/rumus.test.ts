import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { siapkanAturanDanTopik } from "@/prisma/data-uji";
import { prosesBatch } from "@/server/kon/impor-konten";
import { simpanBab } from "@/server/kon/modul";
import { cuplikan, simpanSoal } from "@/server/kon/soal";
import { buatAdmin, kosongkanDb } from "./bantu";

let adminId: string;
let numerik: string;
let batch: string;

beforeEach(async () => {
  await kosongkanDb();
  await siapkanAturanDanTopik(db);
  adminId = (await buatAdmin()).user.id;
  numerik = (await db.topik.findFirstOrThrow({ where: { subtes: "TIU", nama: "Numerik" } })).id;
  batch = await mkdtemp(path.join(tmpdir(), "batch-rumus-"));
  await mkdir(path.join(batch, "soal"));
});
afterEach(async () => {
  await rm(batch, { recursive: true, force: true });
});

// Format keluaran Tiptap: data-latex sebelum data-type, isi kosong.
const rumusTiptap = (latex: string) => `<span data-latex="${latex}" data-type="inline-math"></span>`;
const opsi = (teks: string[]) => teks.map((t, i) => ({ label: "ABCDE"[i], teks: t, isKunci: i === 3 }));

describe("Rumus di soal dan modul", () => {
  it("menyimpan rumus di teks soal sebagai MathML, dan rumus opsi sebagai teks sumber", async () => {
    const r = await simpanSoal(
      adminId,
      null,
      {
        subtes: "TIU",
        topikId: numerik,
        teks: `<p>Hasil dari ${rumusTiptap("\\frac{3}{4} + \\frac{5}{6} - \\frac{1}{3}")} adalah ....</p>`,
        pembahasan: `<p>Samakan penyebut: ${rumusTiptap("\\frac{15}{12} = 1\\frac{1}{4}")}</p>`,
        opsi: opsi(["$1$", "$1\\frac{1}{12}$", "$1\\frac{1}{6}$", "$1\\frac{1}{4}$", "$1\\frac{1}{3}$"]),
      },
      false,
    );
    expect(r.ok).toBe(true);
    const s = await db.soal.findUniqueOrThrow({ where: { id: r.ok ? r.id : 0 }, include: { opsi: { orderBy: { label: "asc" } } } });
    expect(s.teks).toContain('<span data-type="inline-math" data-latex="\\frac{3}{4} + \\frac{5}{6} - \\frac{1}{3}"><math');
    expect(s.pembahasan).toContain("<mfrac>");
    expect(s.opsi[3].teks).toBe("$1\\frac{1}{4}$");
    expect(cuplikan(s.teks)).toBe("Hasil dari $\\frac{3}{4} + \\frac{5}{6} - \\frac{1}{3}$ adalah ....");
  });

  it("menolak rumus tidak valid di teks soal dan opsi dengan pesan per field", async () => {
    const r = await simpanSoal(
      adminId,
      null,
      { subtes: "TIU", topikId: numerik, teks: `<p>${rumusTiptap("\\frac{1}{")}</p>`, pembahasan: "<p>p</p>", opsi: opsi(["a", "$\\sqrt{$", "c", "d", "e"]) },
      false,
    );
    expect(r.ok).toBe(false);
    const galat = r.ok ? [] : r.galat;
    expect(galat.find((g) => g.field === "teks")?.pesan).toMatch(/^Rumus tidak valid/);
    expect(galat.find((g) => g.field === "opsi.1")?.pesan).toMatch(/^Opsi B: Rumus tidak valid/);
    expect(await db.soal.count()).toBe(0);
  });

  it("menolak perintah yang tidak diizinkan di isi bab modul", async () => {
    const topik = await db.topik.findFirstOrThrow({ where: { subtes: "TIU" } });
    const r = await simpanBab(adminId, null, { subtes: "TIU", topikId: topik.id, judul: "Bab", slug: "bab", ringkasan: "r", isi: `<p>Isi ${rumusTiptap("\\href{https://contoh.id}{x}")}</p>` }, false);
    expect(r).toMatchObject({ ok: false, field: "isi", pesan: "Perintah \\href tidak diizinkan di rumus." });
  });
});

describe("Rumus di impor bahan konten", () => {
  const berkas = (opsiB: string) =>
    `---\nsubtes: TIU\ntopik: Numerik\nkunci: D\n---\n\n## Soal\n\nHasil dari $\\frac{3}{4} + \\frac{5}{6} - \\frac{1}{3}$ adalah ....\n\n## Opsi\n\nA. $1$\nB. ${opsiB}\nC. $1\\frac{1}{6}$\nD. $1\\frac{1}{4}$\nE. $1\\frac{1}{3}$\n\n## Pembahasan\n\n$$\n\\frac{9}{12} + \\frac{10}{12} - \\frac{4}{12} = \\frac{15}{12}\n$$\n`;

  it("mengimpor rumus sebaris, rumus blok, dan rumus di opsi", async () => {
    await writeFile(path.join(batch, "soal", "pecahan.md"), berkas("$1\\frac{1}{12}$"));
    const [h] = await prosesBatch(batch, { adminId });
    expect(h.status).toBe("diimpor");
    const s = await db.soal.findFirstOrThrow({ include: { opsi: { orderBy: { label: "asc" } } } });
    expect(s.teks).toContain('data-latex="\\frac{3}{4} + \\frac{5}{6} - \\frac{1}{3}"><math');
    expect(s.pembahasan).toContain('<div data-type="block-math" data-latex="\\frac{9}{12} + \\frac{10}{12} - \\frac{4}{12} = \\frac{15}{12}"><math');
    expect(s.opsi.map((o) => o.teks)).toEqual(["$1$", "$1\\frac{1}{12}$", "$1\\frac{1}{6}$", "$1\\frac{1}{4}$", "$1\\frac{1}{3}$"]);
    expect(s.opsi.find((o) => o.isKunci)?.label).toBe("D");
  });

  it("melaporkan rumus tidak valid di opsi saat diperiksa", async () => {
    await writeFile(path.join(batch, "soal", "pecahan.md"), berkas("$1\\frac{1}{12$"));
    const [h] = await prosesBatch(batch, { adminId: null });
    expect(h.status).toBe("error");
    expect(h.pesan[0]).toMatch(/^Opsi B: Rumus tidak valid/);
  });
});
