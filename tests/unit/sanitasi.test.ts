import { describe, expect, it } from "vitest";
import { htmlKosong, hitungKata, sanitasiHtml, teksKeHtml } from "@/lib/sanitasi";

describe("sanitasi HTML", () => {
  it("membuang script, event handler, dan javascript: URL", () => {
    const h = sanitasiHtml(`<p onclick="x()">Hai<script>alert(1)</script></p><a href="javascript:alert(1)">x</a><iframe src="https://e.com"></iframe>`);
    expect(h).not.toMatch(/script|onclick|javascript|iframe/);
    expect(h).toContain("<p>Hai</p>");
  });
  it("mempertahankan heading, daftar, tabel, dan kotak Contoh Soal", () => {
    const h = sanitasiHtml(`<h2>Judul</h2><ul><li>a</li></ul><table><tbody><tr><td colspan="2">x</td></tr></tbody></table><div class="contoh-soal bahaya">Soal</div>`);
    expect(h).toContain("<h2>Judul</h2>");
    expect(h).toContain('<td colspan="2">');
    expect(h).toContain('<div class="contoh-soal">');
  });
  it("gambar hanya dari /uploads atau https", () => {
    expect(sanitasiHtml(`<img src="/uploads/abc.png" alt="a">`)).toContain('src="/uploads/abc.png"');
    expect(sanitasiHtml(`<img src="https://cdn.contoh.id/a.png">`)).toContain("https://cdn.contoh.id/a.png");
    expect(sanitasiHtml(`<img src="data:image/png;base64,AAA">`)).not.toContain("<img");
    expect(sanitasiHtml(`<img src="/uploads/../etc/passwd">`)).not.toContain("<img");
  });
  it("tautan dibuka di tab baru dengan rel noopener", () => {
    expect(sanitasiHtml(`<a href="https://bkn.go.id">BKN</a>`)).toBe('<a href="https://bkn.go.id" target="_blank" rel="noopener noreferrer">BKN</a>');
  });
  it("teks polos impor diubah ke paragraf yang di-escape", () => {
    expect(teksKeHtml("Baris <1>\nlanjut\n\nParagraf 2")).toBe("<p>Baris &lt;1&gt;<br>lanjut</p><p>Paragraf 2</p>");
  });
  it("mendeteksi konten kosong dan menghitung kata", () => {
    expect(htmlKosong("<p> </p>")).toBe(true);
    expect(htmlKosong('<p><img src="/uploads/a.png"></p>')).toBe(false);
    expect(hitungKata("<p>satu dua</p><p>tiga</p>")).toBe(3);
  });
});
