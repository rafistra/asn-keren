import sanitizeHtml from "sanitize-html";
import { isiRumus, rumusKeTeks } from "@/lib/rumus";

function rumus(jenis: string): sanitizeHtml.Transformer {
  return (tagName, attribs) => {
    if (attribs["data-type"] === jenis) return { tagName, attribs: { "data-type": jenis, "data-latex": attribs["data-latex"] ?? "" } };
    const { "data-type": _t, "data-latex": _l, ...lain } = attribs;
    return { tagName, attribs: lain };
  };
}

// HTML dari editor Admin disanitasi sebelum disimpan dan sebelum dirender (CLAUDE.md §3).
const OPSI: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "strong", "b", "em", "i", "u", "s", "sub", "sup", "code",
    "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "hr",
    "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tr", "th", "td", "div", "span",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
    div: ["class", "data-type", "data-latex"],
    span: ["data-type", "data-latex"],
  },
  allowedClasses: { div: ["contoh-soal"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  transformTags: {
    // Elemen rumus (lib/rumus.ts): hanya data-type dan data-latex, dalam urutan tetap. Elemen lain tidak boleh memakai keduanya.
    span: rumus("inline-math"),
    div: rumus("block-math"),
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer" },
    }),
  },
  exclusiveFilter: (frame) => frame.tag === "img" && !/^(\/uploads\/[A-Za-z0-9_-]+\.(png|jpe?g|webp)$|https:\/\/)/i.test(frame.attribs.src ?? ""),
};

/** Sanitasi lalu isi elemen rumus dengan MathML dari data-latex (MathML tidak pernah berasal dari input). */
export function sanitasiHtml(html: string): string {
  return isiRumus(sanitizeHtml(html ?? "", OPSI).trim());
}

/** Teks polos (impor Excel) → HTML paragraf yang aman. */
export function teksKeHtml(teks: string): string {
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
  return teks
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** Konten rich text dianggap kosong jika tidak ada teks maupun gambar. */
export function htmlKosong(html: string): boolean {
  return !/<img\s/i.test(html) && sanitizeHtml(html ?? "", { allowedTags: [], allowedAttributes: {} }).trim() === "";
}

export function hitungKata(html: string): number {
  const teks = rumusKeTeks(html ?? "").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
  return teks.split(/\s+/).filter(Boolean).length;
}
