import type { Metadata } from "next";
import { wajibAdmin } from "@/lib/sesi";
import { daftarAturan } from "@/server/kon/aturan";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { KelolaAturan } from "./Klien";

export const metadata: Metadata = { title: "Aturan CAT" };

export default async function HalamanAturan({ searchParams }: { searchParams: Promise<{ versi?: string }> }) {
  await wajibAdmin();
  const { versi } = await searchParams;
  const daftar = await daftarAturan();
  const terpilih = daftar.find((a) => a.id === versi) ?? daftar.find((a) => a.aktif) ?? daftar[0] ?? null;
  return (
    <>
      <JudulAdmin judul="Aturan CAT" keterangan="Komposisi soal, durasi, penilaian, dan passing grade SKD." />
      <KelolaAturan daftar={daftar.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }))} terpilihId={terpilih?.id ?? null} />
    </>
  );
}
