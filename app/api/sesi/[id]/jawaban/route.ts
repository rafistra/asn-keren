import { NextResponse } from "next/server";
import { z } from "zod";
import { simpanJawaban } from "@/server/try/layanan";
import { pesertaApi } from "@/server/try/api";

const skema = z.object({
  soalId: z.number().int(),
  opsiLabel: z.enum(["A", "B", "C", "D", "E"]).nullable(),
  ragu: z.boolean(),
  nomor: z.number().int().min(0).optional(),
  tokenTab: z.string().min(1),
});

// FR-TRY-006: autosave setiap pemilihan, penghapusan, dan tanda ragu-ragu.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const a = await pesertaApi();
  if (a.galat) return a.galat;
  const p = skema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ kode: "INPUT" }, { status: 400 });
  const { id } = await params;
  const r = await simpanJawaban(a.s.user.id, id, p.data);
  if (r.ok) return NextResponse.json({ kode: "OK" });
  const status = r.kode === "TAB_LAIN" ? 409 : r.kode === "WAKTU_HABIS" || r.kode === "SELESAI" ? 410 : r.kode === "TIDAK_ADA" ? 404 : 400;
  return NextResponse.json({ kode: r.kode, sesiId: r.sesiId }, { status });
}
