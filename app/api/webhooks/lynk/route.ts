import { NextResponse } from "next/server";
import { terimaWebhook } from "@/server/pkt/layanan";

// FR-PKT-003: POST /api/webhooks/lynk. Hanya mencatat transaksi; tidak pernah mengaktifkan Premium.
export async function POST(req: Request) {
  const raw = await req.text();
  const r = await terimaWebhook(raw, req.headers.get("x-lynk-signature"));
  return NextResponse.json(r.body, { status: r.status });
}
