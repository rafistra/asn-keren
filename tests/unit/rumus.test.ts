import { describe, expect, it } from "vitest";
import { markdownKeHtml } from "@/lib/impor-konten";
import { daftarLatexTeks, galatRumusHtml, isiRumus, latexKeMathml, periksaLatex, rumusKeTeks, teksOpsiKeHtml } from "@/lib/rumus";
import { hitungKata, sanitasiHtml } from "@/lib/sanitasi";

describe("Rumus LaTeX → MathML", () => {
  it("merender pecahan menjadi <math> dengan <mfrac>", () => {
    const m = latexKeMathml("\\frac{2xy}{x+y}");
    expect(m).toMatch(/^<math xmlns="http:\/\/www.w3.org\/1998\/Math\/MathML">/);
    expect(m).toContain("<mfrac>");
    expect(latexKeMathml("x^2", true)).toContain('display="block"');
  });

  it("menolak LaTeX tidak valid, perintah tidak diizinkan, dan rumus terlalu panjang", () => {
    expect(periksaLatex("\\frac{1}{2}")).toBeNull();
    expect(periksaLatex("\\frac{1}{")).toMatch(/^Rumus tidak valid:/);
    expect(periksaLatex("\\href{javascript:alert(1)}{x}")).toBe("Perintah \\href tidak diizinkan di rumus.");
    expect(latexKeMathml("\\href{javascript:alert(1)}{x}")).not.toContain("javascript:alert(1)</mtext>");
    expect(periksaLatex("   ")).toBe("Rumus kosong.");
    expect(periksaLatex("x".repeat(501))).toBe("Rumus maksimal 500 karakter.");
  });

  it("LaTeX tidak valid dirender sebagai teks yang di-escape, bukan HTML", () => {
    expect(latexKeMathml("<img src=x onerror=alert(1)>{")).toBe("<code>&lt;img src=x onerror=alert(1)&gt;{</code>");
  });
});

describe("Rumus di rich text", () => {
  const span = (latex: string, urutanTiptap = false) =>
    urutanTiptap ? `<span data-latex="${latex}" data-type="inline-math"></span>` : `<span data-type="inline-math" data-latex="${latex}"></span>`;

  it("sanitasi mengisi MathML dari data-latex, apa pun urutan atribut dari Tiptap", () => {
    const html = sanitasiHtml(`<p>Hitung ${span("\\frac{3}{4}", true)} lalu</p><div data-latex="\\sqrt{2}" data-type="block-math"></div>`);
    expect(html).toContain('<span data-type="inline-math" data-latex="\\frac{3}{4}"><math');
    expect(html).toContain("<mfrac>");
    expect(html).toContain('<div data-type="block-math" data-latex="\\sqrt{2}"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block">');
  });

  it("MathML dari input selalu dibuang dan dibuat ulang dari data-latex", () => {
    const palsu = `<p><span data-type="inline-math" data-latex="x"><math><mtext>palsu</mtext></math><script>alert(1)</script></span></p>`;
    const html = sanitasiHtml(palsu);
    expect(html).not.toContain("palsu");
    expect(html).not.toContain("<script");
    expect(html).toContain("<mi>x</mi>");
  });

  it("atribut rumus pada elemen lain dibuang, dan data-latex berisi kutip tidak bisa keluar dari atribut", () => {
    expect(sanitasiHtml('<span data-latex="x" data-type="lain">a</span>')).toBe("<span>a</span>");
    const html = sanitasiHtml(`<span data-type="inline-math" data-latex='a" onmouseover="alert(1)'></span>`);
    expect(html).toContain('data-latex="a&quot; onmouseover=&quot;alert(1)"');
    expect(html).not.toContain('" onmouseover="');
  });

  it("sanitasi idempoten: HTML yang sudah berisi MathML menghasilkan HTML yang sama", () => {
    const sekali = sanitasiHtml(`<p>${span("x^{2} + 1")}</p>`);
    expect(sanitasiHtml(sekali)).toBe(sekali);
    expect(isiRumus(sekali)).toBe(sekali);
  });

  it("galat rumus di rich text dilaporkan; cuplikan dan hitung kata memakai sumber LaTeX", () => {
    expect(galatRumusHtml(`<p>${span("\\frac{1}{")}</p>`)).toMatch(/^Rumus tidak valid/);
    expect(galatRumusHtml(`<p>${span("\\frac{1}{2}")}</p>`)).toBeNull();
    const html = sanitasiHtml(`<p>Nilai ${span("\\frac{1}{2}")}</p>`);
    expect(rumusKeTeks(html)).toBe("<p>Nilai  $\\frac{1}{2}$ </p>");
    expect(hitungKata(html)).toBe(2);
  });
});

describe("Rumus di teks opsi ($…$)", () => {
  it("mengenali $…$ tetapi bukan nominal dolar atau \\$", () => {
    expect(daftarLatexTeks("$\\frac{2}{5}$ km")).toEqual(["\\frac{2}{5}"]);
    expect(daftarLatexTeks("US$5 dan US$10")).toEqual([]);
    expect(daftarLatexTeks("harga \\$5")).toEqual([]);
    expect(daftarLatexTeks("Rp50.000")).toEqual([]);
  });

  it("teks biasa tidak diubah (null); teks berumus di-escape dan berisi MathML", () => {
    expect(teksOpsiKeHtml("Rp288.000")).toBeNull();
    const h = teksOpsiKeHtml("<b>a</b> $x^2$ km")!;
    expect(h.startsWith("&lt;b&gt;a&lt;/b&gt; <math")).toBe(true);
    expect(h.endsWith("</math> km")).toBe(true);
  });
});

describe("Rumus di Markdown bahan konten", () => {
  it("melindungi LaTeX dari parser Markdown (garis bawah, garis miring terbalik)", () => {
    const html = sanitasiHtml(markdownKeHtml("Nilai $a_1 + a_2$ adalah *tebal* dan $x_{n}^{2}$.\n\n$$\n\\frac{a}{b}\n$$\n\nHarga \\$5."));
    expect(html).toContain('data-latex="a_1 + a_2"');
    expect(html).toContain('data-latex="x_{n}^{2}"');
    expect(html).toContain('<div data-type="block-math" data-latex="\\frac{a}{b}"><math');
    expect(html).toContain("<em>tebal</em>");
    expect(html).toContain("Harga $5.");
    expect(html).not.toContain("RUMUSXQ");
  });
});
