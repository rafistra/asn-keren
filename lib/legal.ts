import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { env } from "@/lib/env";
import { sanitasiHtml } from "@/lib/sanitasi";

export type DokumenLegal = { judul: string; berlakuSejak: string; html: string };

/**
 * Render content/legal/*.md apa adanya (FR-BRD-002, CLAUDE.md §12).
 * Placeholder [EMAIL BANTUAN], [EMAIL PRIVASI], dan [DOMAIN] diisi dari env; sisanya tetap tampil.
 */
export function isiPlaceholder(teks: string) {
  const domain = new URL(env.APP_URL).host;
  return teks
    .replaceAll("[EMAIL BANTUAN]", env.EMAIL_BANTUAN)
    .replaceAll("[EMAIL PRIVASI]", env.EMAIL_PRIVASI)
    .replaceAll("[DOMAIN]", domain);
}

export async function bacaDokumenLegal(nama: "syarat-ketentuan" | "kebijakan-privasi"): Promise<DokumenLegal> {
  const mentah = await readFile(path.join(process.cwd(), "content", "legal", `${nama}.md`), "utf8");
  const m = mentah.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const depan = m?.[1] ?? "";
  let badan = m?.[2] ?? mentah;
  const ambil = (k: string) => depan.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, "m"))?.[1] ?? "";
  // Judul halaman dirender sendiri; H1 dokumen dibuang agar tidak ganda.
  badan = badan.replace(/^#\s+.+\n/m, "");
  const html = sanitasiHtml(await marked.parse(isiPlaceholder(badan)));
  return { judul: ambil("judul"), berlakuSejak: isiPlaceholder(ambil("berlaku_sejak")), html };
}
