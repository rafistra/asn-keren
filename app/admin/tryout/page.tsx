import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { wajibAdmin } from "@/lib/sesi";
import { daftarAturan } from "@/server/kon/aturan";
import { ambilPaketAdmin, daftarPaketAdmin, syaratTayang } from "@/server/kon/paket";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { DaftarPaket, FormPaket } from "./Klien";
import { daftarTopik } from "@/server/kon/topik";

export const metadata: Metadata = { title: "Paket Tryout" };

export default async function HalamanPaketAdmin({ searchParams }: { searchParams: Promise<{ paket?: string }> }) {
  await wajibAdmin();
  const { paket } = await searchParams;
  if (paket) {
    const [aturan, topik] = await Promise.all([daftarAturan(), daftarTopik()]);
    const data = paket === "baru" ? null : await ambilPaketAdmin(paket);
    if (paket !== "baru" && !data) notFound();
    const syarat = data ? await syaratTayang(data.id) : null;
    return (
      <FormPaket
        key={paket}
        aturan={aturan.map((a) => ({ id: a.id, nama: a.nama, aktif: a.aktif, jumlah: { TWK: a.jumlahTwk, TIU: a.jumlahTiu, TKP: a.jumlahTkp } }))}
        topik={topik.map((t) => ({ id: t.id, nama: t.nama, subtes: t.subtes }))}
        syarat={syarat}
        awal={
          data
            ? { id: data.id, nama: data.nama, jenis: data.jenis, aturanCatId: data.aturanCatId, status: data.status, soal: data.soal }
            : null
        }
      />
    );
  }
  const daftar = await daftarPaketAdmin();
  return (
    <>
      <JudulAdmin judul="Paket Tryout" />
      <DaftarPaket awal={daftar} />
    </>
  );
}
