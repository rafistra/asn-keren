import { NextResponse } from "next/server";
import { alasanSesiHilang, ambilSesi } from "@/lib/sesi";

/** Pengguna peserta untuk Route Handler Layar CAT; 401 berisi alasan agar klien bisa mengarahkan ke /masuk. */
export async function pesertaApi() {
  const s = await ambilSesi();
  if (!s || s.user.role !== "PESERTA") {
    return { galat: NextResponse.json({ kode: "TIDAK_MASUK", alasan: await alasanSesiHilang() }, { status: 401 }) } as const;
  }
  return { s } as const;
}
