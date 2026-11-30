import { NextResponse } from "next/server";
import { akhiriSesi } from "@/server/try/layanan";
import { pesertaApi } from "@/server/try/api";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await pesertaApi();
  if (a.galat) return a.galat;
  const { id } = await params;
  const r = await akhiriSesi(a.s.user.id, id);
  if (!r.ok) return NextResponse.json({ kode: "TIDAK_ADA" }, { status: 404 });
  return NextResponse.json({ kode: "OK", sesiId: r.sesiId, waktuHabis: r.waktuHabis });
}
