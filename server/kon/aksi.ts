"use server";

import { revalidatePath } from "next/cache";
import { sesiAdmin } from "@/lib/sesi";
import { fileBarisError, templateSoal, type HasilBaris } from "@/lib/impor-soal";
import type { SubtesT } from "@/lib/soal";
import { buatVersiBaru, jadikanAktif, simpanAturan } from "./aturan";
import { simpanBab, tarikBab, urutkanBab } from "./modul";
import { cariSoalTayang, duplikatPaket, hapusPaketDraf, simpanPaket, syaratTayang, tarikPaket, tayangkanPaket, urutkanPaket } from "./paket";
import { batalkanPemeliharaan, jadwalkanPemeliharaan } from "./pemeliharaan";
import { hapusSoal, imporSoal, periksaFileImpor, simpanSoal, ubahStatusMassal } from "./soal";
import { hapusTopik, tambahTopik, ubahTopik } from "./topik";

// Setiap aksi memeriksa peran Admin di dalam fungsinya sendiri (CLAUDE.md §10).
const TOLAK = { ok: false as const, pesan: "Tidak berhak." };

async function admin() {
  const s = await sesiAdmin();
  return s?.user.id ?? null;
}

// Topik (FR-KON-008)
export async function aksiTambahTopik(input: unknown) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await tambahTopik(a, input);
  revalidatePath("/admin/soal");
  return r;
}
export async function aksiUbahTopik(id: string, nama: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await ubahTopik(a, String(id), String(nama));
  revalidatePath("/admin/soal");
  return r;
}
export async function aksiHapusTopik(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await hapusTopik(a, String(id));
  revalidatePath("/admin/soal");
  return r;
}

// Aturan CAT (FR-KON-006)
export async function aksiBuatVersiAturan() {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await buatVersiBaru(a);
  revalidatePath("/admin/aturan-cat");
  return r;
}
export async function aksiSimpanAturan(id: string, input: unknown) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await simpanAturan(a, String(id), input);
  revalidatePath("/admin/aturan-cat");
  return r;
}
export async function aksiAktifkanAturan(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await jadikanAktif(a, String(id));
  revalidatePath("/admin/aturan-cat");
  return r;
}

// Soal (FR-KON-002..004)
export async function aksiSimpanSoal(id: number | null, input: unknown, tayangkan: boolean) {
  const a = await admin();
  if (!a) return { ok: false as const, galat: [{ field: "", pesan: TOLAK.pesan }] };
  const r = await simpanSoal(a, id === null ? null : Number(id), input, Boolean(tayangkan));
  revalidatePath("/admin/soal");
  return r;
}
export async function aksiStatusSoalMassal(ids: number[], status: "TAYANG" | "DRAF") {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await ubahStatusMassal(a, ids.map(Number).filter(Number.isInteger), status === "TAYANG" ? "TAYANG" : "DRAF");
  revalidatePath("/admin/soal");
  return r;
}
export async function aksiHapusSoal(id: number) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await hapusSoal(a, Number(id));
  revalidatePath("/admin/soal");
  return r;
}
export async function aksiTemplateSoal() {
  if (!(await admin())) return null;
  return (await templateSoal()).toString("base64");
}
export async function aksiPeriksaImpor(form: FormData) {
  if (!(await admin())) return TOLAK;
  const f = form.get("file");
  if (!(f instanceof File)) return { ok: false as const, pesan: "File harus .xlsx, maksimal 5 MB dan 500 baris." };
  return periksaFileImpor(f.name, Buffer.from(await f.arrayBuffer()));
}
export async function aksiImporSoal(form: FormData) {
  const a = await admin();
  if (!a) return TOLAK;
  const f = form.get("file");
  if (!(f instanceof File)) return { ok: false as const, pesan: "File harus .xlsx, maksimal 5 MB dan 500 baris." };
  const p = await periksaFileImpor(f.name, Buffer.from(await f.arrayBuffer()));
  if (!p.ok) return p;
  const r = await imporSoal(a, p.hasil);
  revalidatePath("/admin/soal");
  return r;
}
export async function aksiUnduhBarisError(hasil: HasilBaris[]) {
  if (!(await admin())) return null;
  return (await fileBarisError(hasil)).toString("base64");
}

// Paket (FR-KON-005)
export async function aksiSimpanPaket(id: string | null, input: unknown) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await simpanPaket(a, id, input);
  revalidatePath("/admin/tryout");
  return r;
}
export async function aksiSyaratTayang(id: string) {
  if (!(await admin())) return null;
  return syaratTayang(String(id));
}
export async function aksiTayangkanPaket(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await tayangkanPaket(a, String(id));
  revalidatePath("/admin/tryout");
  revalidatePath("/tryout");
  return r;
}
export async function aksiTarikPaket(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await tarikPaket(a, String(id));
  revalidatePath("/admin/tryout");
  revalidatePath("/tryout");
  return r;
}
export async function aksiDuplikatPaket(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await duplikatPaket(a, String(id));
  revalidatePath("/admin/tryout");
  return r;
}
export async function aksiHapusPaket(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await hapusPaketDraf(a, String(id));
  revalidatePath("/admin/tryout");
  return r;
}
export async function aksiUrutkanPaket(ids: string[]) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await urutkanPaket(a, ids.map(String));
  revalidatePath("/admin/tryout");
  return r;
}
export async function aksiCariSoalTayang(subtes: SubtesT, q: string, topikId?: string) {
  if (!(await admin())) return [];
  return cariSoalTayang(subtes, String(q ?? ""), topikId || undefined);
}

// Modul (FR-KON-007)
export async function aksiSimpanBab(id: string | null, input: unknown, tayangkan: boolean) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await simpanBab(a, id, input, Boolean(tayangkan));
  revalidatePath("/admin/modul");
  revalidatePath("/belajar");
  return r;
}
export async function aksiTarikBab(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await tarikBab(a, String(id));
  revalidatePath("/admin/modul");
  return r;
}
export async function aksiUrutkanBab(ids: string[]) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await urutkanBab(a, ids.map(String));
  revalidatePath("/admin/modul");
  return r;
}

// Pemeliharaan (FR-KON-009)
export async function aksiJadwalkanPemeliharaan(input: unknown) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await jadwalkanPemeliharaan(a, input);
  revalidatePath("/", "layout");
  return r;
}
export async function aksiBatalkanPemeliharaan(id: string) {
  const a = await admin();
  if (!a) return TOLAK;
  const r = await batalkanPemeliharaan(a, String(id));
  revalidatePath("/", "layout");
  return r;
}
