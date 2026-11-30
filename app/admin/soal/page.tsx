import type { Metadata } from "next";
import Link from "next/link";
import { wajibAdmin } from "@/lib/sesi";
import { daftarSoal } from "@/server/kon/soal";
import { daftarTopik } from "@/server/kon/topik";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { halamanDari, Paginasi } from "@/components/pola/Paginasi";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FilterSoal, TabelSoal } from "./Klien";
import { KelolaTopik } from "./Topik";

export const metadata: Metadata = { title: "Bank Soal" };

type Cari = { tab?: string; q?: string; subtes?: string; topik?: string; status?: string; belum?: string; halaman?: string };

export default async function HalamanBankSoal({ searchParams }: { searchParams: Promise<Cari> }) {
  await wajibAdmin();
  const q = await searchParams;
  const tab = q.tab === "topik" ? "topik" : "soal";
  const topik = await daftarTopik();
  const halaman = halamanDari(q.halaman);
  const data = tab === "soal" ? await daftarSoal({ q: q.q, subtes: q.subtes, topik: q.topik, status: q.status, belumDipakai: q.belum === "1", halaman }) : null;

  const kelasTab = (aktif: boolean) =>
    cn("inline-flex min-h-11 items-center border-b-2 px-4 type-small font-medium no-underline", aktif ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text");

  return (
    <>
      <JudulAdmin
        judul="Bank Soal"
        aksi={
          <>
            <Link href="/admin/soal/impor" className={buttonVariants({ variant: "outline" })}>
              Impor Excel
            </Link>
            <Link href="/admin/soal/baru" className={buttonVariants()}>
              Tambah Soal
            </Link>
          </>
        }
      />
      <nav className="mb-6 flex border-b border-border" aria-label="Tab Bank Soal">
        <Link href="/admin/soal" className={kelasTab(tab === "soal")} aria-current={tab === "soal" ? "page" : undefined}>
          Soal
        </Link>
        <Link href="/admin/soal?tab=topik" className={kelasTab(tab === "topik")} aria-current={tab === "topik" ? "page" : undefined}>
          Topik
        </Link>
      </nav>
      {tab === "topik" ? (
        <KelolaTopik topik={topik} />
      ) : (
        <>
          <FilterSoal topik={topik.map((t) => ({ id: t.id, nama: t.nama, subtes: t.subtes }))} />
          <TabelSoal baris={data!.baris.map((b) => ({ ...b, diperbarui: b.diperbarui.toISOString() }))} />
          <Paginasi halaman={halaman} total={data!.total} dasar="/admin/soal" params={{ q: q.q, subtes: q.subtes, topik: q.topik, status: q.status, belum: q.belum }} />
        </>
      )}
    </>
  );
}
