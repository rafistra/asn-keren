// Rumus matematika: LaTeX → MathML (KaTeX). Dipakai di server (simpan, payload Layar CAT/Pembahasan)
// dan di editor Admin. Lihat docs/KEPUTUSAN.md (rumus).
//
// Penyimpanan di rich text mengikuti ekstensi Tiptap Mathematics:
//   <span data-type="inline-math" data-latex="…">MathML</span>
//   <div data-type="block-math" data-latex="…">MathML</div>
// Sumber kebenaran adalah atribut data-latex; MathML di dalamnya selalu dibuat ulang di server.
// Teks opsi (teks polos) memakai penanda `$…$`; `\$` untuk tanda dolar biasa.
import katex from "katex";

const OPSI_KATEX = { output: "mathml", throwOnError: true, trust: false, strict: "ignore", maxSize: 20, maxExpand: 200 } as const;
export const BATAS_LATEX = 500;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const unesc = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Pesan galat bila LaTeX tidak valid atau memakai perintah yang tidak diizinkan; null bila valid. */
export function periksaLatex(latex: string): string | null {
  const t = latex.trim();
  if (!t) return "Rumus kosong.";
  if (t.length > BATAS_LATEX) return `Rumus maksimal ${BATAS_LATEX} karakter.`;
  // Dengan trust: false, KaTeX tidak melempar galat untuk perintah seperti \href atau \url, hanya
  // menampilkannya sebagai teks. Catat perintah itu agar Admin mendapat pesan yang jelas.
  const ditolak: string[] = [];
  try {
    katex.renderToString(t, { ...OPSI_KATEX, trust: (c: { command: string }) => (ditolak.push(c.command), false) });
    return ditolak.length ? `Perintah ${ditolak[0]} tidak diizinkan di rumus.` : null;
  } catch (e) {
    const m = e instanceof Error ? e.message.replace(/^KaTeX parse error:\s*/, "") : String(e);
    return `Rumus tidak valid: ${m}`;
  }
}

/**
 * LaTeX → elemen <math>. LaTeX yang tidak valid ditampilkan apa adanya sebagai teks.
 * Rumus sebaris dirender dengan \displaystyle agar pecahan tidak diperkecil (lebih mudah dibaca
 * peserta). Dilakukan lewat atribut MathML, bukan CSS `math-style`, karena properti itu dibuang
 * oleh pemroses CSS proyek.
 */
export function latexKeMathml(latex: string, blok = false): string {
  try {
    const html = katex.renderToString(blok ? latex.trim() : `\\displaystyle ${latex.trim()}`, { ...OPSI_KATEX, displayMode: blok });
    const m = /<math[\s\S]*<\/math>/.exec(html);
    return m ? m[0] : esc(latex);
  } catch {
    return `<code>${esc(latex)}</code>`;
  }
}

// Elemen rumus dikenali dari data-type, apa pun urutan atributnya (Tiptap menulis data-latex lebih dulu).
// MathML tidak memuat </span> atau </div>, jadi pola non-greedy ini juga cocok untuk elemen yang sudah berisi MathML.
const POLA_SPAN = /<span\b([^>]*\bdata-type="inline-math"[^>]*)>[\s\S]*?<\/span>/g;
const POLA_DIV = /<div\b([^>]*\bdata-type="block-math"[^>]*)>[\s\S]*?<\/div>/g;
const latexDari = (atribut: string) => /\bdata-latex="([^"]*)"/.exec(atribut)?.[1] ?? "";

/**
 * Isi setiap elemen rumus dengan MathML dari atribut data-latex-nya. Dijalankan setelah sanitasi;
 * isi lama elemen rumus selalu dibuang, sehingga MathML tidak pernah berasal dari input.
 */
export function isiRumus(html: string): string {
  return html
    .replace(POLA_SPAN, (_, a: string) => {
      const l = latexDari(a);
      return `<span data-type="inline-math" data-latex="${l}">${latexKeMathml(unesc(l))}</span>`;
    })
    .replace(POLA_DIV, (_, a: string) => {
      const l = latexDari(a);
      return `<div data-type="block-math" data-latex="${l}">${latexKeMathml(unesc(l), true)}</div>`;
    });
}

/** Semua LaTeX di rich text, untuk validasi. */
export function daftarLatexHtml(html: string): string[] {
  return [...html.matchAll(POLA_SPAN), ...html.matchAll(POLA_DIV)].map((m) => unesc(latexDari(m[1])));
}

/** Ganti elemen rumus dengan `$latex$` (cuplikan, hitung kata, deteksi duplikat). */
export function rumusKeTeks(html: string): string {
  const t = (_: string, a: string) => ` $${unesc(latexDari(a))}$ `;
  return html.replace(POLA_SPAN, t).replace(POLA_DIV, t);
}

// `$…$` di teks polos: isi tidak diawali/diakhiri spasi, dan `$` penutup tidak diikuti angka
// (agar "US$5 dan US$10" tidak terbaca sebagai rumus). `\$` adalah tanda dolar biasa.
const POLA_DOLAR = /(?<!\\)\$(?!\s)((?:\\\$|[^$\n])+?)(?<![\s\\])\$(?!\d)/g;

/** Semua LaTeX `$…$` di teks polos (opsi). */
export function daftarLatexTeks(teks: string): string[] {
  return [...teks.matchAll(POLA_DOLAR)].map((m) => m[1]);
}

/** Teks opsi → HTML aman dengan MathML. Null bila tidak ada rumus (tampilkan sebagai teks biasa). */
export function teksOpsiKeHtml(teks: string): string | null {
  if (daftarLatexTeks(teks).length === 0) return null;
  let hasil = "";
  let akhir = 0;
  for (const m of teks.matchAll(POLA_DOLAR)) {
    hasil += esc(teks.slice(akhir, m.index).replace(/\\\$/g, "$")) + latexKeMathml(m[1]);
    akhir = m.index + m[0].length;
  }
  return hasil + esc(teks.slice(akhir).replace(/\\\$/g, "$"));
}

/** Teks opsi untuk tampilan teks polos (cuplikan): rumus ditampilkan sebagai sumbernya. */
export function teksOpsiPolos(teks: string): string {
  return teks.replace(/\\\$/g, "$");
}

/**
 * Markdown bahan konten: lindungi `$$…$$` (blok) dan `$…$` (sebaris) dari parser Markdown,
 * lalu kembalikan sebagai elemen rumus Tiptap.
 */
export function lindungiRumusMarkdown(md: string): { md: string; pulihkan: (html: string) => string } {
  const simpan: string[] = [];
  const token = (html: string) => {
    simpan.push(html);
    return `RUMUSXQ${simpan.length - 1}QX`;
  };
  const hasil = md
    .replace(/^[ \t]*\$\$([\s\S]+?)\$\$[ \t]*$/gm, (_, l: string) => `\n${token(`<div data-type="block-math" data-latex="${esc(l.trim())}"></div>`)}\n`)
    .replace(POLA_DOLAR, (_, l: string) => token(`<span data-type="inline-math" data-latex="${esc(l)}"></span>`))
    .replace(/\\\$/g, "$");
  return {
    md: hasil,
    pulihkan: (html) =>
      html
        .replace(/<p>RUMUSXQ(\d+)QX<\/p>/g, (_, i: string) => simpan[Number(i)])
        .replace(/RUMUSXQ(\d+)QX/g, (_, i: string) => simpan[Number(i)]),
  };
}

/** Galat rumus pertama di rich text, atau null. */
export function galatRumusHtml(html: string): string | null {
  for (const l of daftarLatexHtml(html)) {
    const g = periksaLatex(l);
    if (g) return g;
  }
  return null;
}

/** Galat rumus pertama di teks polos `$…$` (opsi), atau null. */
export function galatRumusTeks(teks: string): string | null {
  for (const l of daftarLatexTeks(teks)) {
    const g = periksaLatex(l);
    if (g) return g;
  }
  return null;
}
