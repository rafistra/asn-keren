"use server";

import { revalidatePath } from "next/cache";
import { sesiAdmin } from "@/lib/sesi";
import { hapusInfo, simpanInfo } from "./layanan";

const TOLAK = { ok: false as const, field: "", pesan: "Tidak berhak." };

export async function aksiSimpanInfo(id: string | null, input: unknown, tayangkan: boolean) {
  const s = await sesiAdmin();
  if (!s) return TOLAK;
  const r = await simpanInfo(s.user.id, id, input, Boolean(tayangkan));
  revalidatePath("/admin/info");
  revalidatePath("/info");
  revalidatePath("/");
  return r;
}

export async function aksiHapusInfo(id: string) {
  const s = await sesiAdmin();
  if (!s) return TOLAK;
  const r = await hapusInfo(s.user.id, String(id));
  revalidatePath("/admin/info");
  revalidatePath("/info");
  return r;
}
