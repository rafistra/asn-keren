"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sesiAdmin } from "@/lib/sesi";
import { hapusAkunPeserta, ubahStatusAkun } from "./admin";

const TIDAK_BERHAK = { ok: false as const, pesan: "Tidak berhak." };

export async function aksiUbahStatusAkun(userId: string, status: "AKTIF" | "NONAKTIF") {
  const s = await sesiAdmin();
  if (!s) return TIDAK_BERHAK;
  const p = z.object({ userId: z.string().min(1), status: z.enum(["AKTIF", "NONAKTIF"]) }).safeParse({ userId, status });
  if (!p.success) return { ok: false as const, pesan: "Input tidak valid." };
  const r = await ubahStatusAkun(s.user.id, p.data.userId, p.data.status);
  revalidatePath("/admin/pengguna");
  return r;
}

export async function aksiHapusAkun(userId: string, konfirmasiEmail: string) {
  const s = await sesiAdmin();
  if (!s) return TIDAK_BERHAK;
  const r = await hapusAkunPeserta(s.user.id, String(userId), String(konfirmasiEmail));
  revalidatePath("/admin/pengguna");
  return r;
}
