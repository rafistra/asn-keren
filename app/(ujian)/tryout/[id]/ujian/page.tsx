import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { wajibPeserta } from "@/lib/sesi";
import { muatSesiUjian } from "@/server/try/layanan";
import { LayarCatKlien } from "@/components/cat/LayarCatKlien";

export const metadata: Metadata = { title: "Layar CAT", robots: { index: false } };

export default async function HalamanUjian({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await wajibPeserta(`/tryout/${id}/ujian`);
  const m = await muatSesiUjian(s.user, id);
  if (m.status !== "berjalan") {
    const t = m.sesiTerakhir;
    if (t?.status === "SELESAI") redirect(`/hasil/${t.id}${t.waktuHabis ? "?waktuHabis=1" : ""}`);
    redirect(`/tryout/${id}`);
  }
  return <LayarCatKlien data={m.sesi} paketId={id} />;
}
