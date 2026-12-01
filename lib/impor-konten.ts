// Format bahan konten untuk `pnpm impor-konten` (alat internal, lihat docs/KEPUTUSAN.md).
// Satu berkas Markdown per soal (`soal/*.md`) atau per bab modul (`bab/*.md`).
// Spesifikasi lengkap: bahan/README.md.
import { marked } from "marked";
import { lindungiRumusMarkdown } from "@/lib/rumus";
import { LABEL_OPSI, SUBTES, type LabelOpsi, type SubtesT } from "@/lib/soal";

export type MetaBerkas = Record<string, string>;

export type OpsiMentah = { label: LabelOpsi; teks: string; gambar: string | null; bobot: number | null };

export type SoalMentah = {
  subtes: SubtesT;
  topik: string;
  kunci: LabelOpsi | null;
  teksMd: string;
  opsi: OpsiMentah[];
  pembahasanMd: string;
};

export type BabMentah = {
  subtes: SubtesT;
  topik: string;
  judul: string;
  slug: string | null;
  ringkasan: string;
  isiMd: string;
};

export type Hasil<T> = { ok: true; data: T } | { ok: false; galat: string[] };

/** Frontmatter sederhana `kunci: nilai` di antara dua baris `---`. */
export function pisahFrontmatter(isi: string): { meta: MetaBerkas; badan: string } | null {
  const teks = isi.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(teks);
  if (!m) return null;
  const meta: MetaBerkas = {};
  for (const baris of m[1].split("\n")) {
    if (!baris.trim() || baris.trim().startsWith("#")) continue;
    const i = baris.indexOf(":");
    if (i < 0) continue;
    meta[baris.slice(0, i).trim().toLowerCase()] = baris.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return { meta, badan: m[2] };
}

/** Bagi badan berdasarkan judul `## Nama`. Kunci bagian dalam huruf kecil. */
export function pisahBagian(badan: string): Map<string, string> {
  const bagian = new Map<string, string>();
  let nama: string | null = null;
  let isi: string[] = [];
  const simpan = () => {
    if (nama !== null) bagian.set(nama, isi.join("\n").trim());
  };
  for (const baris of badan.split("\n")) {
    const m = /^##\s+(.+?)\s*$/.exec(baris);
    if (m) {
      simpan();
      nama = m[1].toLowerCase();
      isi = [];
    } else {
      isi.push(baris);
    }
  }
  simpan();
  return bagian;
}

const POLA_GAMBAR = /!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?\s*\)/g;

/** Semua path gambar yang dirujuk di Markdown. */
export function daftarGambar(md: string): string[] {
  return [...md.matchAll(POLA_GAMBAR)].map((m) => m[2]);
}

/** Ganti path gambar lokal dengan URL hasil unggah. */
export function gantiGambar(md: string, peta: Map<string, string>): string {
  return md.replace(POLA_GAMBAR, (asli, alt: string, p: string) => {
    const url = peta.get(p);
    return url ? `![${alt}](${url})` : asli;
  });
}

function subtesDari(meta: MetaBerkas, galat: string[]): SubtesT | null {
  const s = (meta.subtes ?? "").toUpperCase();
  if (!(SUBTES as readonly string[]).includes(s)) {
    galat.push("subtes harus TWK, TIU, atau TKP");
    return null;
  }
  return s as SubtesT;
}

/**
 * Opsi ditulis satu per baris: `A. teks`, untuk TKP `A. [3] teks`.
 * Gambar opsi ditulis di baris yang sama atau baris berikutnya: `![alt](../gambar/x.png)`.
 */
export function bacaOpsi(md: string, subtes: SubtesT, galat: string[]): OpsiMentah[] {
  const opsi: OpsiMentah[] = [];
  let kini: OpsiMentah | null = null;
  for (const baris of md.split("\n")) {
    const m = /^\s*(?:[-*]\s*)?([A-E])[.)]\s*(?:\[(\d)\]\s*)?(.*)$/.exec(baris);
    if (m) {
      kini = { label: m[1] as LabelOpsi, teks: m[3], gambar: null, bobot: m[2] ? Number(m[2]) : null };
      opsi.push(kini);
    } else if (kini && baris.trim()) {
      kini.teks += " " + baris.trim();
    }
  }
  for (const o of opsi) {
    const g = daftarGambar(o.teks);
    if (g.length > 1) galat.push(`opsi ${o.label} hanya boleh punya satu gambar`);
    o.gambar = g[0] ?? null;
    o.teks = o.teks.replace(POLA_GAMBAR, "").replace(/\s+/g, " ").trim();
    if (!o.teks) galat.push(`opsi ${o.label}: teks wajib diisi (untuk opsi bergambar, tulis keterangan singkat)`);
  }
  const label = opsi.map((o) => o.label).join("");
  if (label !== "ABCDE") galat.push(`opsi harus tepat A, B, C, D, E berurutan (ditemukan: ${label || "tidak ada"})`);
  if (subtes === "TKP") {
    const bobot = opsi.map((o) => o.bobot ?? 0).sort().join("");
    if (bobot !== "12345") galat.push("TKP: setiap opsi wajib bertanda bobot [1]–[5], masing-masing dipakai tepat sekali");
  } else if (opsi.some((o) => o.bobot !== null)) {
    galat.push(`${subtes}: opsi tidak boleh punya bobot; gunakan "kunci" di frontmatter`);
  }
  return opsi;
}

export function bacaSoal(isi: string): Hasil<SoalMentah> {
  const galat: string[] = [];
  const f = pisahFrontmatter(isi);
  if (!f) return { ok: false, galat: ["frontmatter (--- … ---) tidak ditemukan di awal berkas"] };
  const subtes = subtesDari(f.meta, galat);
  const topik = f.meta.topik ?? "";
  if (!topik) galat.push("topik wajib diisi");
  const bagian = pisahBagian(f.badan);
  const teksMd = bagian.get("soal") ?? "";
  const pembahasanMd = bagian.get("pembahasan") ?? "";
  if (!teksMd) galat.push('bagian "## Soal" wajib diisi');
  if (!pembahasanMd) galat.push('bagian "## Pembahasan" wajib diisi');
  if (!bagian.has("opsi")) galat.push('bagian "## Opsi" wajib ada');
  let kunci: LabelOpsi | null = null;
  if (subtes && subtes !== "TKP") {
    const k = (f.meta.kunci ?? "").toUpperCase();
    if ((LABEL_OPSI as readonly string[]).includes(k)) kunci = k as LabelOpsi;
    else galat.push(`${subtes}: kunci wajib A–E`);
  } else if (subtes === "TKP" && f.meta.kunci) {
    galat.push("TKP tidak memakai kunci; gunakan bobot [1]–[5] di setiap opsi");
  }
  const opsi = subtes ? bacaOpsi(bagian.get("opsi") ?? "", subtes, galat) : [];
  if (galat.length || !subtes) return { ok: false, galat };
  return { ok: true, data: { subtes, topik, kunci, teksMd, opsi, pembahasanMd } };
}

export function bacaBab(isi: string): Hasil<BabMentah> {
  const galat: string[] = [];
  const f = pisahFrontmatter(isi);
  if (!f) return { ok: false, galat: ["frontmatter (--- … ---) tidak ditemukan di awal berkas"] };
  const subtes = subtesDari(f.meta, galat);
  const { topik = "", judul = "", ringkasan = "", slug = "" } = f.meta;
  if (!topik) galat.push("topik wajib diisi");
  if (!judul) galat.push("judul wajib diisi");
  else if (judul.length > 100) galat.push("judul maksimal 100 karakter");
  if (!ringkasan) galat.push("ringkasan wajib diisi");
  else if (ringkasan.length > 160) galat.push("ringkasan maksimal 160 karakter");
  const isiMd = f.badan.trim();
  if (!isiMd) galat.push("isi bab wajib diisi");
  if (galat.length || !subtes) return { ok: false, galat };
  return { ok: true, data: { subtes, topik, judul, slug: slug || null, ringkasan, isiMd } };
}

/**
 * Markdown → HTML. Blok `:::contoh-soal … :::` menjadi kotak "Contoh Soal" modul (FR-KON-007).
 * Rumus `$…$` (sebaris) dan `$$…$$` (baris sendiri) menjadi elemen rumus (lib/rumus.ts).
 * Hasilnya tetap harus disanitasi (`sanitasiHtml`) sebelum disimpan.
 */
export function markdownKeHtml(md: string): string {
  const r = lindungiRumusMarkdown(md);
  const parse = (p: string) => marked.parse(p, { async: false, gfm: true });
  const potongan = r.md.split(/^:::contoh-soal[ \t]*\n([\s\S]*?)^:::[ \t]*$/m);
  return r.pulihkan(potongan.map((p, i) => (i % 2 === 1 ? `<div class="contoh-soal">${parse(p)}</div>` : parse(p))).join(""));
}
