import { notFound } from "next/navigation";
import { sesiAdmin } from "@/lib/sesi";
import { eksporDataPeserta } from "@/server/aut/admin";

// FR-AUT-013: "Unduh Data Peserta" → file JSON.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await sesiAdmin();
  if (!s) notFound();
  const { id } = await params;
  const data = await eksporDataPeserta(s.user.id, id);
  if (!data) notFound();
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="data-peserta-${id}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
