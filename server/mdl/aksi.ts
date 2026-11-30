"use server";

import { revalidatePath } from "next/cache";
import { sesiPeserta } from "@/lib/sesi";
import { ubahSelesai } from "./layanan";

export async function aksiTandaiSelesai(babId: string, selesai: boolean) {
  const s = await sesiPeserta();
  if (!s) return { ok: false as const, pesan: "Sesi berakhir. Silakan masuk lagi." };
  const r = await ubahSelesai(s.user, String(babId), Boolean(selesai));
  revalidatePath("/belajar");
  revalidatePath("/dasbor");
  return r;
}
