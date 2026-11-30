import { NextResponse } from "next/server";
import { klaimTab } from "@/server/try/layanan";
import { pesertaApi } from "@/server/try/api";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await pesertaApi();
  if (a.galat) return a.galat;
  const { id } = await params;
  const tokenTab = await klaimTab(a.s.user.id, id);
  if (!tokenTab) return NextResponse.json({ kode: "SELESAI" }, { status: 410 });
  return NextResponse.json({ tokenTab });
}
