import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { wajibAdmin } from "@/lib/sesi";
import { ambilSoal } from "@/server/kon/soal";
import { daftarTopik } from "@/server/kon/topik";
import { EditorSoal } from "./EditorSoal";

export const metadata: Metadata = { title: "Editor Soal" };

export default async function HalamanEditorSoal({ params }: { params: Promise<{ id: string }> }) {
  await wajibAdmin();
  const { id } = await params;
  const topik = (await daftarTopik()).map((t) => ({ id: t.id, nama: t.nama, subtes: t.subtes }));
  if (id === "baru") return <EditorSoal topik={topik} awal={null} />;
  const n = Number(id);
  if (!Number.isInteger(n)) notFound();
  const s = await ambilSoal(n);
  if (!s) notFound();
  return (
    <EditorSoal
      topik={topik}
      awal={{
        id: s.id,
        subtes: s.subtes,
        topikId: s.topikId,
        teks: s.teks,
        pembahasan: s.pembahasan,
        status: s.status,
        opsi: s.opsi.map((o) => ({ label: o.label, teks: o.teks, gambar: o.gambar, isKunci: o.isKunci, bobot: o.bobot })),
        dipakaiPaketTayang: s.pakai.dipakaiPaketTayang,
        bolehHapus: !s.pakai.pernahDipakaiSesi && !s.pakai.dipakaiPaketTayang,
      }}
    />
  );
}
