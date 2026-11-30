import { NextResponse } from "next/server";
import { simpanPosisi } from "@/server/try/layanan";
import { pesertaApi } from "@/server/try/api";

// Soal terakhir yang dibuka, untuk pemulihan sesi (FR-TRY-006).
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await pesertaApi();
  if (a.galat) return a.galat;
  const b = (await req.json().catch(() => ({}))) as { nomor?: number; tokenTab?: string };
  const { id } = await params;
  if (typeof b.nomor === "number" && typeof b.tokenTab === "string") await simpanPosisi(a.s.user.id, id, b.nomor, b.tokenTab);
  return NextResponse.json({ kode: "OK" });
}
