import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibPeserta } from "@/lib/sesi";
import { dataRanking } from "@/server/hsl/layanan";
import { Banner } from "@/components/pola/Alert";
import { PanelTerkunci } from "@/components/peserta/PanelTerkunci";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import { TabelRanking } from "./TabelRanking";

export const metadata: Metadata = { title: "Ranking Tryout" };

export default async function HalamanRanking({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await wajibPeserta(`/tryout/${id}/ranking`);
  const r = await dataRanking(s.user, id);
  if (!r) notFound();
  const fmt = (n: number) => n.toLocaleString("id-ID");
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8 md:px-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/tryout" />}>Tryout</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href={`/tryout/${id}`} />}>{r.paket.nama}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Ranking</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="type-h1">Ranking {r.paket.nama}</h1>
      {r.terkunci ? (
        <PanelTerkunci pesan="Ranking tryout premium tersedia di Paket Premium." />
      ) : (
        <>
          {r.milik ? (
            <section className="rounded-lg border border-primary bg-surface p-4 md:p-6">
              <p className="type-h3">
                Peringkat Anda: {fmt(r.milik.peringkat)} dari {fmt(r.total)}
              </p>
              <p className="text-text-muted">Skor total {r.milik.skorTotal}</p>
            </section>
          ) : (
            <Banner
              jenis="info"
              aksi={
                <Link href={`/tryout/${id}`} className={buttonVariants({ variant: "outline", className: "border-on-signal bg-transparent text-on-signal hover:bg-on-signal/10 hover:text-on-signal" })}>
                  Mulai Tryout
                </Link>
              }
            >
              Kerjakan tryout ini untuk masuk ranking.
            </Banner>
          )}
          <p className="type-small text-text-muted">Diperbarui saat halaman dibuka · {fmt(r.total)} peserta</p>
          <TabelRanking atas={r.atas} milik={r.milikDiLuarAtas ? r.milik : null} />
        </>
      )}
    </div>
  );
}
