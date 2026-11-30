import { z } from "zod";

// Dipakai bersama oleh form (React Hook Form) dan Server Action.
export const PESAN_SANDI = "Minimal 8 karakter, memuat huruf dan angka";

export const skemaNama = z
  .string()
  .trim()
  .min(3, "Nama Lengkap minimal 3 karakter.")
  .max(100, "Nama Lengkap maksimal 100 karakter.");

export const skemaEmail = z.string().trim().toLowerCase().min(1, "Email wajib diisi.").email("Format email tidak valid.");

export const skemaSandi = z
  .string()
  .min(8, PESAN_SANDI + ".")
  .max(128, "Kata sandi maksimal 128 karakter.")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), PESAN_SANDI + ".");

export const sandiValid = (v: string) => skemaSandi.safeParse(v).success;

export const skemaDaftar = z.object({
  nama: skemaNama,
  email: skemaEmail,
  sandi: skemaSandi,
  setuju: z.literal(true, { error: "Anda wajib menyetujui Syarat & Ketentuan dan Kebijakan Privasi." }),
});
export type InputDaftar = z.infer<typeof skemaDaftar>;

export const skemaMasuk = z.object({
  email: z.string().trim().toLowerCase().min(1),
  sandi: z.string().min(1),
  next: z.string().optional(),
});

export const skemaLupaSandi = z.object({ email: skemaEmail });
export const skemaSandiBaru = z.object({ token: z.string().min(1), sandi: skemaSandi });

export const skemaProfil = z.object({ nama: skemaNama });
export const skemaUbahSandi = z.object({ lama: z.string().min(1, "Kata sandi saat ini wajib diisi."), baru: skemaSandi });
export const skemaBuatSandi = z.object({ baru: skemaSandi });

/** Hanya izinkan path relatif internal untuk ?next= agar tidak menjadi open redirect. */
export function nextAman(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  if (next.startsWith("/masuk") || next.startsWith("/daftar") || next.startsWith("/api/")) return null;
  return next;
}
