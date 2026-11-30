import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { wajibAdmin } from "@/lib/sesi";
import { SUBTES, type SubtesT } from "@/lib/soal";
import { daftarBabAdmin } from "@/server/kon/modul";
import { daftarTopik } from "@/server/kon/topik";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { DaftarBab, FormBab } from "./Klien";

export const metadata: Metadata = { title: "Modul Belajar" };

export default async function HalamanModulAdmin({ searchParams }: { searchParams: Promise<{ subtes?: string; bab?: string; status?: string }> }) {
  await wajibAdmin();
  const q = await searchParams;
  const topik = (await daftarTopik()).map((t) => ({ id: t.id, nama: t.nama, subtes: t.subtes }));
  if (q.bab) {
    const bab = q.bab === "baru" ? null : await db.babModul.findUnique({ where: { id: q.bab } });
    if (q.bab !== "baru" && !bab) notFound();
    return (
      <FormBab
        key={q.bab}
        topik={topik}
        awal={bab ? { id: bab.id, subtes: bab.subtes, topikId: bab.topikId, judul: bab.judul, slug: bab.slug, ringkasan: bab.ringkasan, isi: bab.isi, status: bab.status, estimasiMenit: bab.estimasiMenit } : null}
        subtesAwal={(SUBTES as readonly string[]).includes(q.subtes ?? "") ? (q.subtes as SubtesT) : "TWK"}
      />
    );
  }
  const subtes = (SUBTES as readonly string[]).includes(q.subtes ?? "") ? (q.subtes as SubtesT) : "TWK";
  const bab = await daftarBabAdmin(subtes, q.status);
  return (
    <>
      <JudulAdmin judul="Modul Belajar" />
      <DaftarBab key={subtes + (q.status ?? "")} subtes={subtes} status={q.status} awal={bab.map((b) => ({ ...b, diperbarui: b.diperbarui.toISOString() }))} />
    </>
  );
}
