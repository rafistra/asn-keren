import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { wajibPeserta } from "@/lib/sesi";
import { ambilPembahasan } from "@/server/hsl/layanan";
import { TampilanPembahasan } from "./TampilanPembahasan";

export const metadata: Metadata = { title: "Pembahasan" };

export default async function HalamanPembahasan({ params }: { params: Promise<{ sesiId: string }> }) {
  const { sesiId } = await params;
  const s = await wajibPeserta(`/hasil/${sesiId}/pembahasan`);
  const p = await ambilPembahasan(s.user, sesiId);
  if (!p) notFound();
  return <TampilanPembahasan data={p} />;
}
