"use server";

import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/sesi";
import { mulaiSesi } from "./layanan";

/** "Mulai Tryout", "Lanjutkan Tryout", dan "Kerjakan Lagi" (FR-TRY-002, FR-TRY-007). */
export async function aksiMulaiTryout(paketId: string) {
  const s = await ambilSesi();
  if (!s || s.user.role !== "PESERTA") redirect(`/masuk?next=/tryout/${paketId}`);
  const r = await mulaiSesi(s.user, String(paketId));
  if (!r.ok) return r;
  redirect(`/tryout/${paketId}/ujian`);
}
