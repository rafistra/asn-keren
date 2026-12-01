import { describe, expect, it } from "vitest";
import { bacaBab, bacaSoal, daftarGambar, gantiGambar, markdownKeHtml, pisahFrontmatter } from "@/lib/impor-konten";
import { sanitasiHtml } from "@/lib/sanitasi";

const soal = (meta: string, opsi: string, ekstra = "") => `---\n${meta}\n---\n\n## Soal\n\nTeks soal ${ekstra}\n\n## Opsi\n\n${opsi}\n\n## Pembahasan\n\nKarena begitu.\n`;
const OPSI = "A. satu\nB. dua\nC. tiga\nD. empat\nE. lima";
const OPSI_TKP = "A. [1] satu\nB. [2] dua\nC. [5] tiga\nD. [4] empat\nE. [3] lima";

describe("Impor konten: format bahan", () => {
  it("membaca frontmatter sederhana, termasuk nilai yang mengandung titik dua", () => {
    const f = pisahFrontmatter("---\nsubtes: TWK\nsumber: buku.pdf hlm. 3: atas\n---\nbadan");
    expect(f?.meta).toEqual({ subtes: "TWK", sumber: "buku.pdf hlm. 3: atas" });
    expect(f?.badan).toBe("badan");
    expect(pisahFrontmatter("tanpa frontmatter")).toBeNull();
  });

  it("membaca soal TWK/TIU dengan kunci", () => {
    const r = bacaSoal(soal("subtes: twk\ntopik: Pancasila\nkunci: b", OPSI));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.subtes).toBe("TWK");
    expect(r.data.kunci).toBe("B");
    expect(r.data.opsi.map((o) => o.teks)).toEqual(["satu", "dua", "tiga", "empat", "lima"]);
  });

  it("membaca soal TKP dengan bobot 1–5", () => {
    const r = bacaSoal(soal("subtes: TKP\ntopik: Pelayanan Publik", OPSI_TKP));
    expect(r.ok && r.data.opsi.map((o) => o.bobot)).toEqual([1, 2, 5, 4, 3]);
  });

  it("menolak kunci hilang, bobot ganda, dan opsi tidak lengkap", () => {
    const tanpaKunci = bacaSoal(soal("subtes: TIU\ntopik: Numerik", OPSI));
    expect(!tanpaKunci.ok && tanpaKunci.galat).toContain("TIU: kunci wajib A–E");
    const bobotGanda = bacaSoal(soal("subtes: TKP\ntopik: Pelayanan Publik", OPSI_TKP.replace("[3]", "[1]")));
    expect(bobotGanda.ok).toBe(false);
    const kurang = bacaSoal(soal("subtes: TWK\ntopik: Pancasila\nkunci: A", "A. satu\nB. dua\nC. tiga\nD. empat"));
    expect(!kurang.ok && kurang.galat.join()).toContain("opsi harus tepat A, B, C, D, E");
    const kunciTkp = bacaSoal(soal("subtes: TKP\ntopik: Pelayanan Publik\nkunci: A", OPSI_TKP));
    expect(kunciTkp.ok).toBe(false);
  });

  it("memisahkan gambar opsi dari teksnya dan mewajibkan teks opsi", () => {
    const r = bacaSoal(soal("subtes: TIU\ntopik: Figural\nkunci: D", "A. Kiri atas ![alt a](../gambar/a.png)\nB. b\n![alt b](../gambar/b.png)\nC. c\nD. d\nE. e"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.opsi[0]).toMatchObject({ teks: "Kiri atas", gambar: "../gambar/a.png" });
    expect(r.data.opsi[1]).toMatchObject({ teks: "b", gambar: "../gambar/b.png" });
    const tanpaTeks = bacaSoal(soal("subtes: TIU\ntopik: Figural\nkunci: A", "A. ![x](a.png)\nB. b\nC. c\nD. d\nE. e"));
    expect(!tanpaTeks.ok && tanpaTeks.galat.join()).toContain("opsi A: teks wajib diisi");
  });

  it("membaca bab dan menolak ringkasan lebih dari 160 karakter", () => {
    const ok = bacaBab("---\nsubtes: TWK\ntopik: Pancasila\njudul: Judul\nringkasan: Ringkas\n---\nIsi bab.");
    expect(ok.ok && ok.data.slug).toBeNull();
    const panjang = bacaBab(`---\nsubtes: TWK\ntopik: Pancasila\njudul: Judul\nringkasan: ${"x".repeat(161)}\n---\nIsi.`);
    expect(!panjang.ok && panjang.galat).toContain("ringkasan maksimal 160 karakter");
  });

  it("mengganti path gambar dengan URL unggahan", () => {
    const md = "a ![satu](../gambar/x.png) b ![dua](../gambar/x.png)";
    expect(daftarGambar(md)).toEqual(["../gambar/x.png", "../gambar/x.png"]);
    expect(gantiGambar(md, new Map([["../gambar/x.png", "/uploads/abc.png"]]))).toBe("a ![satu](/uploads/abc.png) b ![dua](/uploads/abc.png)");
  });

  it("mengubah tabel dan kotak Contoh Soal menjadi HTML yang lolos sanitasi", () => {
    const html = sanitasiHtml(markdownKeHtml("| a | b |\n|---|--:|\n| 1 | 2 |\n\n:::contoh-soal\n**Soal** contoh\n:::\n\nPenutup ![g](/uploads/0123456789abcdef0123456789abcdef.png)"));
    expect(html).toContain("<table>");
    expect(html).toContain('<div class="contoh-soal"><p><strong>Soal</strong> contoh</p>');
    expect(html).toContain('<img src="/uploads/0123456789abcdef0123456789abcdef.png" alt="g"');
  });
});
