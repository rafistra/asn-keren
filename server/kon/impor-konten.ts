// Impor bahan konten (soal dan bab modul) dari folder batch Markdown + gambar.
// Alat internal untuk alur olah konten berbantuan AI (docs/KEPUTUSAN.md, FR-KON-002/004/007).
// Semua hasil impor berstatus Draf; penayangan tetap lewat tinjauan Admin.
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { bacaBab, bacaSoal, daftarGambar, gantiGambar, markdownKeHtml, type BabMentah, type SoalMentah } from "@/lib/impor-konten";
import { galatRumusHtml, rumusKeTeks } from "@/lib/rumus";
import { htmlKosong, sanitasiHtml } from "@/lib/sanitasi";
import { skemaSoal, type SubtesT } from "@/lib/soal";
import { simpanGambar, validasiGambar } from "@/lib/unggah";
import { simpanBab, skemaBab, slugify } from "./modul";
import { galatRumusSoal, simpanSoal } from "./soal";

export const AKSI_IMPOR = "IMPOR_KONTEN";

export type StatusBerkas = "siap" | "diimpor" | "dilewati" | "error";
export type HasilBerkas = {
  berkas: string;
  jenis: "soal" | "bab";
  status: StatusBerkas;
  pesan: string[];
  peringatan: string[];
  id?: string;
};

type Berkas = {
  relatif: string;
  jenis: "soal" | "bab";
  isi: string;
  gambar: Map<string, { abs: string; isi: Buffer }>;
  sidik: string;
};

async function daftarMd(dir: string): Promise<string[]> {
  try {
    return (await readdir(dir)).filter((n) => n.toLowerCase().endsWith(".md")).sort();
  } catch {
    return [];
  }
}

const teksPolos = (s: string) =>
  rumusKeTeks(s)
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[*_`#>|]/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/** Baca berkas dan gambar yang dirujuknya. Path gambar relatif terhadap berkas dan wajib di dalam folder batch. */
async function muatBerkas(akar: string, relatif: string, jenis: "soal" | "bab", galat: string[]): Promise<Berkas> {
  const abs = path.join(akar, relatif);
  const isi = await readFile(abs, "utf8");
  const gambar = new Map<string, { abs: string; isi: Buffer }>();
  const hash = createHash("sha256").update(isi);
  for (const p of daftarGambar(isi)) {
    if (gambar.has(p)) continue;
    if (/^[a-z]+:\/\//i.test(p) || p.startsWith("/")) {
      galat.push(`gambar ${p}: gunakan path relatif ke file lokal di folder batch`);
      continue;
    }
    const absGambar = path.resolve(path.dirname(abs), p);
    if (path.relative(akar, absGambar).startsWith("..")) {
      galat.push(`gambar ${p}: berada di luar folder batch`);
      continue;
    }
    let b: Buffer;
    try {
      b = await readFile(absGambar);
    } catch {
      galat.push(`gambar ${p}: file tidak ditemukan`);
      continue;
    }
    const v = validasiGambar(b);
    if (!v.ok) {
      galat.push(`gambar ${p}: ${v.pesan}`);
      continue;
    }
    gambar.set(p, { abs: absGambar, isi: b });
    hash.update(b);
  }
  return { relatif, jenis, isi, gambar, sidik: hash.digest("hex") };
}

/** Berkas yang sama persis (teks dan gambar) pernah diimpor dan hasilnya masih ada. */
async function sudahDiimpor(sidik: string, jenis: "soal" | "bab"): Promise<string | null> {
  const log = await db.auditLog.findMany({ where: { aksi: AKSI_IMPOR, data: { path: ["sidik"], equals: sidik } }, select: { entitasId: true } });
  for (const l of log) {
    if (!l.entitasId) continue;
    const ada = jenis === "soal" ? await db.soal.findUnique({ where: { id: Number(l.entitasId) }, select: { id: true } }) : await db.babModul.findUnique({ where: { id: l.entitasId }, select: { id: true } });
    if (ada) return l.entitasId;
  }
  return null;
}

function inputSoal(s: SoalMentah, topikId: string, peta: Map<string, string>) {
  return {
    subtes: s.subtes,
    topikId,
    teks: markdownKeHtml(gantiGambar(s.teksMd, peta)),
    pembahasan: markdownKeHtml(gantiGambar(s.pembahasanMd, peta)),
    opsi: s.opsi.map((o) => ({ label: o.label, teks: o.teks, gambar: o.gambar ? (peta.get(o.gambar) ?? null) : null, isKunci: o.label === s.kunci, bobot: o.bobot })),
  };
}

function inputBab(b: BabMentah, topikId: string, peta: Map<string, string>) {
  return { subtes: b.subtes, topikId, judul: b.judul, slug: b.slug ?? slugify(b.judul), ringkasan: b.ringkasan, isi: markdownKeHtml(gantiGambar(b.isiMd, peta)) };
}

/**
 * Periksa (dan bila `adminId` diberikan, impor) satu folder batch berisi `soal/*.md` dan `bab/*.md`.
 * Seperti impor Excel, hanya berkas valid yang diimpor; berkas error dilaporkan.
 * Berkas yang sama persis tidak diimpor dua kali, sehingga batch aman dijalankan ulang setelah perbaikan.
 */
export async function prosesBatch(folder: string, opsi: { adminId: string | null; batch?: string }): Promise<HasilBerkas[]> {
  const akar = path.resolve(folder);
  const batch = opsi.batch ?? path.basename(akar);
  const daftar = [
    ...(await daftarMd(path.join(akar, "soal"))).map((n) => ({ relatif: path.join("soal", n), jenis: "soal" as const })),
    ...(await daftarMd(path.join(akar, "bab"))).map((n) => ({ relatif: path.join("bab", n), jenis: "bab" as const })),
  ];
  if (daftar.length === 0) throw new Error(`Tidak ada berkas .md di ${path.join(folder, "soal")} atau ${path.join(folder, "bab")}.`);

  const topik = new Map<string, string>();
  for (const t of await db.topik.findMany()) topik.set(`${t.subtes}:${t.nama.toLowerCase()}`, t.id);
  const teksAda = new Map<SubtesT, Map<string, number>>();
  const soalSerupa = async (subtes: SubtesT, teks: string) => {
    if (!teksAda.has(subtes)) {
      const m = new Map<string, number>();
      for (const s of await db.soal.findMany({ where: { subtes }, select: { id: true, teks: true } })) m.set(teksPolos(s.teks), s.id);
      teksAda.set(subtes, m);
    }
    return teksAda.get(subtes)!.get(teksPolos(teks)) ?? null;
  };
  const slugBatch = new Map<string, string>();
  const unggahan = new Map<string, string>();
  const hasil: HasilBerkas[] = [];

  for (const d of daftar) {
    const h: HasilBerkas = { berkas: d.relatif, jenis: d.jenis, status: "siap", pesan: [], peringatan: [] };
    hasil.push(h);
    const b = await muatBerkas(akar, d.relatif, d.jenis, h.pesan);
    const lama = await sudahDiimpor(b.sidik, d.jenis);
    if (lama) {
      h.status = "dilewati";
      h.id = lama;
      h.pesan.length = 0;
      h.pesan.push(`sudah diimpor sebelumnya (${d.jenis === "soal" ? `soal #${lama}` : `bab ${lama}`})`);
      continue;
    }
    const p = d.jenis === "soal" ? bacaSoal(b.isi) : bacaBab(b.isi);
    if (!p.ok) h.pesan.push(...p.galat);
    if (!p.ok || h.pesan.length) {
      h.status = "error";
      continue;
    }
    const topikId = topik.get(`${p.data.subtes}:${p.data.topik.toLowerCase()}`);
    if (!topikId) {
      h.status = "error";
      h.pesan.push(`topik "${p.data.topik}" tidak ada di subtes ${p.data.subtes} (lihat: pnpm impor-konten --topik)`);
      continue;
    }

    // Validasi akhir memakai skema yang sama dengan editor; gambar diberi URL sementara.
    const petaUji = new Map([...b.gambar.keys()].map((k) => [k, "/uploads/00000000000000000000000000000000.png"]));
    if (d.jenis === "soal") {
      const s = p.data as SoalMentah;
      const input = inputSoal(s, topikId, petaUji);
      const v = skemaSoal.safeParse(input);
      if (!v.success) h.pesan.push(...v.error.issues.map((i) => i.message));
      if (htmlKosong(sanitasiHtml(input.teks))) h.pesan.push("teks soal kosong setelah dibersihkan");
      if (htmlKosong(sanitasiHtml(input.pembahasan))) h.pesan.push("pembahasan kosong setelah dibersihkan");
      h.pesan.push(...galatRumusSoal(sanitasiHtml(input.teks), sanitasiHtml(input.pembahasan), input.opsi).map((g) => (g.field === "teks" ? `soal: ${g.pesan}` : g.field === "pembahasan" ? `pembahasan: ${g.pesan}` : g.pesan)));
      if (b.gambar.size === 0) {
        const serupa = await soalSerupa(s.subtes, input.teks);
        if (serupa) h.peringatan.push(`teks sama dengan soal #${serupa} di bank soal`);
      }
    } else {
      const input = inputBab(p.data as BabMentah, topikId, petaUji);
      const v = skemaBab.safeParse(input);
      if (!v.success) h.pesan.push(...v.error.issues.map((i) => i.message));
      if (htmlKosong(sanitasiHtml(input.isi))) h.pesan.push("isi bab kosong setelah dibersihkan");
      const rumus = galatRumusHtml(sanitasiHtml(input.isi));
      if (rumus) h.pesan.push(rumus);
      if (slugBatch.has(input.slug)) h.pesan.push(`slug "${input.slug}" sama dengan ${slugBatch.get(input.slug)}`);
      else if (await db.babModul.findUnique({ where: { slug: input.slug }, select: { id: true } })) h.pesan.push(`slug "${input.slug}" sudah dipakai bab lain; isi "slug" di frontmatter`);
      slugBatch.set(input.slug, d.relatif);
    }
    if (h.pesan.length) {
      h.status = "error";
      continue;
    }
    if (!opsi.adminId) continue;

    // Impor: unggah gambar (sekali per file), lalu simpan lewat layanan yang sama dengan editor.
    const peta = new Map<string, string>();
    for (const [rujukan, g] of b.gambar) {
      let url = unggahan.get(g.abs);
      if (!url) {
        const u = await simpanGambar(g.isi);
        if (!u.ok) {
          h.pesan.push(`gambar ${rujukan}: ${u.pesan}`);
          continue;
        }
        url = u.url;
        unggahan.set(g.abs, url);
      }
      peta.set(rujukan, url);
    }
    if (h.pesan.length) {
      h.status = "error";
      continue;
    }
    if (d.jenis === "soal") {
      const r = await simpanSoal(opsi.adminId, null, inputSoal(p.data as SoalMentah, topikId, peta), false);
      if (!r.ok) {
        h.status = "error";
        h.pesan.push(...r.galat.map((g) => g.pesan));
        continue;
      }
      h.id = String(r.id);
    } else {
      const r = await simpanBab(opsi.adminId, null, inputBab(p.data as BabMentah, topikId, peta), false);
      if (!r.ok) {
        h.status = "error";
        h.pesan.push(r.pesan);
        continue;
      }
      h.id = r.id;
    }
    h.status = "diimpor";
    await catatAudit({ adminId: opsi.adminId, aksi: AKSI_IMPOR, entitas: d.jenis === "soal" ? "Soal" : "BabModul", entitasId: h.id, data: { batch, berkas: d.relatif, sidik: b.sidik } });
  }
  return hasil;
}

export async function daftarTopikTeks() {
  const t = await db.topik.findMany({ orderBy: [{ subtes: "asc" }, { createdAt: "asc" }] });
  return t.map((x) => `${x.subtes}\t${x.nama}`).join("\n");
}
