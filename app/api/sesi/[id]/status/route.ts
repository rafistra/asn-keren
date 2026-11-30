import { NextResponse } from "next/server";
import { statusSesi } from "@/server/try/layanan";
import { pesertaApi } from "@/server/try/api";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await pesertaApi();
  if (a.galat) return a.galat;
  const { id } = await params;
  const tab = new URL(req.url).searchParams.get("tab") ?? "";
  return NextResponse.json(await statusSesi(a.s.user.id, id, tab), { headers: { "Cache-Control": "no-store" } });
}
