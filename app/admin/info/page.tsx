import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { db } from "@/lib/db";
import { wajibAdmin } from "@/lib/sesi";
import { daftarInfoAdmin } from "@/server/inf/layanan";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { halamanDari, Paginasi } from "@/components/pola/Paginasi";
import { buttonVariants } from "@/components/ui/button";
import { FilterInfo, FormInfo, TabelInfo } from "./Klien";

export const metadata: Metadata = { title: "Kelola Info Rekrutmen" };

type Cari = { info?: string; q?: string; kategori?: string; status?: string; halaman?: string };

export default async function HalamanInfoAdmin({ searchParams }: { searchParams: Promise<Cari> }) {
  await wajibAdmin();
  const q = await searchParams;
  if (q.info) {
    const i = q.info === "baru" ? null : await db.infoRekrutmen.findUnique({ where: { id: q.info } });
    if (q.info !== "baru" && !i) notFound();
    return (
      <FormInfo
        key={q.info}
        awal={
          i
            ? {
                id: i.id, judul: i.judul, slug: i.slug, kategori: i.kategori, ringkasan: i.ringkasan, isi: i.isi, sumberUrl: i.sumberUrl,
                tanggalAcara: i.tanggalAcara ? new Date(i.tanggalAcara.getTime() + 8 * 3_600_000).toISOString().slice(0, 10) : "",
                sampul: i.sampul ?? "", status: i.status,
              }
            : null
        }
      />
    );
  }
  const halaman = halamanDari(q.halaman);
  const { total, baris } = await daftarInfoAdmin({ q: q.q, kategori: q.kategori, status: q.status, halaman });
  return (
    <>
      <JudulAdmin
        judul="Info Rekrutmen"
        aksi={
          <Link href="/admin/info?info=baru" className={buttonVariants()}>
            <PlusIcon className="size-4" aria-hidden /> Tambah Info
          </Link>
        }
      />
      <FilterInfo />
      <TabelInfo baris={baris.map((b) => ({ id: b.id, judul: b.judul, kategori: b.kategori, status: b.status, terbitAt: b.terbitAt?.toISOString() ?? null }))} />
      <Paginasi halaman={halaman} total={total} dasar="/admin/info" params={{ q: q.q, kategori: q.kategori, status: q.status }} />
    </>
  );
}
