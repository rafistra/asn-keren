import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";

export const MAKS_GAMBAR = 1024 * 1024;
export const PESAN_GAMBAR = "Gambar harus JPG, PNG, atau WebP, maksimal 1 MB.";

const TIPE = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
type Ekstensi = keyof typeof TIPE;

/** Kenali jenis gambar dari isi file (magic bytes), bukan dari nama atau header klien. */
export function jenisGambar(b: Uint8Array): Ekstensi | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "png";
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

export function validasiGambar(b: Uint8Array): { ok: true; ext: Ekstensi } | { ok: false; pesan: string } {
  if (b.length === 0 || b.length > MAKS_GAMBAR) return { ok: false, pesan: PESAN_GAMBAR };
  const ext = jenisGambar(b);
  if (!ext) return { ok: false, pesan: PESAN_GAMBAR };
  return { ok: true, ext };
}

export async function simpanGambar(b: Uint8Array): Promise<{ ok: true; url: string } | { ok: false; pesan: string }> {
  const v = validasiGambar(b);
  if (!v.ok) return v;
  const nama = `${randomBytes(16).toString("hex")}.${v.ext}`;
  await mkdir(env.UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(env.UPLOAD_DIR, nama), b);
  return { ok: true, url: `/uploads/${nama}` };
}

const POLA_NAMA = /^[a-f0-9]{32}\.(jpg|png|webp)$/;

export async function bacaGambar(nama: string): Promise<{ isi: Buffer; tipe: string } | null> {
  if (!POLA_NAMA.test(nama)) return null;
  try {
    const isi = await readFile(path.join(env.UPLOAD_DIR, nama));
    return { isi, tipe: TIPE[nama.split(".")[1] as Ekstensi] };
  } catch {
    return null;
  }
}
