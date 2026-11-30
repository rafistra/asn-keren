import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { ambilSesi, wajibPeserta } from "@/lib/sesi";
import { ambilBab } from "@/server/mdl/layanan";
import { HtmlAman } from "@/components/cat/TampilanSoal";
import { Banner } from "@/components/pola/Alert";
import { PanelTerkunci } from "@/components/peserta/PanelTerkunci";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DaftarIsiMobile, TombolSelesai } from "./Klien";

export const metadata: Metadata = { title: "Materi Modul" };

export default async function HalamanBab({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ pratinjau?: string }> }) {
  const { slug } = await params;
  const { pratinjau } = await searchParams;
  // Pratinjau Admin (FR-KON-007) memakai halaman yang sama, termasuk untuk bab Draf.
  const sAdmin = pratinjau === "1" ? await ambilSesi() : null;
  const s = sAdmin?.user.role === "ADMIN" ? sAdmin : await wajibPeserta(`/belajar/${slug}`);
  if (!s) redirect(`/masuk?next=/belajar/${slug}`);
  const d = await ambilBab(s.user, slug, { pratinjauAdmin: s.user.role === "ADMIN" });
  if (!d) notFound();
  const { bab } = d;
  const kelasNav = (aktif: boolean) => cn(buttonVariants({ variant: "outline" }), !aktif && "pointer-events-none opacity-50");
  return (
    <div className="mx-auto flex w-full max-w-content gap-8 px-4 py-8 md:px-6">
      {d.terbuka ? (
        <aside className="hidden w-[260px] shrink-0 lg:block" aria-label="Daftar isi">
          <nav className="sticky top-24 flex flex-col gap-1">
            <p className="mb-2 type-caption font-semibold tracking-wide text-text-muted">{bab.subtes}</p>
            {d.daftarIsi.map((x) => (
              <Link
                key={x.id}
                href={`/belajar/${x.slug}${sAdmin ? "?pratinjau=1" : ""}`}
                aria-current={x.aktif ? "page" : undefined}
                className={cn("flex min-h-11 items-center gap-2 rounded-md px-3 type-small no-underline", x.aktif ? "bg-primary/10 font-semibold text-primary" : "text-text hover:bg-muted")}
              >
                <span className="flex-1">{x.judul}</span>
                {x.selesai ? <span className="text-success" aria-label="Selesai">✓</span> : null}
              </Link>
            ))}
          </nav>
        </aside>
      ) : null}
      <article className="mx-auto flex w-full max-w-[720px] min-w-0 flex-col gap-6">
        {sAdmin?.user.role === "ADMIN" ? <Banner jenis="info">Pratinjau Admin{bab.status === "DRAF" ? " · bab ini masih Draf" : ""}</Banner> : null}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/belajar" />}>Belajar</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href={`/belajar?tab=${bab.subtes.toLowerCase()}`} />}>{bab.subtes}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{bab.judul}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {d.terbuka ? <DaftarIsiMobile daftar={d.daftarIsi.map((x) => ({ slug: x.slug, judul: x.judul, aktif: x.aktif }))} /> : null}
        <header className="flex flex-col gap-2">
          <h1 className="type-h1">{bab.judul}</h1>
          <p className="type-small text-text-muted">±{bab.estimasiMenit} menit membaca</p>
        </header>
        {d.terbuka && bab.isi ? (
          <>
            <HtmlAman html={bab.isi} className="type-body" />
            {s.user.role === "PESERTA" ? <TombolSelesai babId={bab.id} awal={d.selesai} /> : null}
            <nav className="flex justify-between gap-3 border-t border-border pt-6" aria-label="Navigasi bab">
              <Link href={d.sebelumnya ? `/belajar/${d.sebelumnya.slug}` : "#"} aria-disabled={!d.sebelumnya} className={kelasNav(Boolean(d.sebelumnya))}>
                <ChevronLeftIcon aria-hidden /> Bab Sebelumnya
              </Link>
              <Link href={d.berikutnya ? `/belajar/${d.berikutnya.slug}` : "#"} aria-disabled={!d.berikutnya} className={kelasNav(Boolean(d.berikutnya))}>
                Bab Berikutnya <ChevronRightIcon aria-hidden />
              </Link>
            </nav>
          </>
        ) : (
          <>
            <p>{bab.ringkasan}</p>
            <PanelTerkunci pesan="Materi lengkap tersedia di Paket Premium." />
          </>
        )}
      </article>
    </div>
  );
}
