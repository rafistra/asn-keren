import type { Metadata } from "next";
import { wajibAdmin } from "@/lib/sesi";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { AlurImpor } from "./AlurImpor";

export const metadata: Metadata = { title: "Impor Soal" };

export default async function HalamanImporSoal() {
  await wajibAdmin();
  return (
    <>
      <JudulAdmin judul="Impor Soal" keterangan="Soal hasil impor masuk sebagai Draf dan perlu ditinjau sebelum ditayangkan." />
      <AlurImpor />
    </>
  );
}
