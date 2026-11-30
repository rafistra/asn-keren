import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLinkIcon } from "lucide-react";
import { ambilSesi } from "@/lib/sesi";
import { formatTanggal } from "@/lib/waktu";
import { detailInfo, KATEGORI } from "@/server/inf/layanan";
import { HtmlAman } from "@/components/cat/TampilanSoal";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";

type P = { params: Promise<{ slug: string }> };

/** FR-INF-002: meta judul, deskripsi dari ringkasan, dan gambar Open Graph. */
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = await detailInfo((await params).slug);
  if (!i) return { title: "Halaman tidak ditemukan" };
  return {
    title: i.judul,
    description: i.ringkasan,
    openGraph: { title: i.judul, description: i.ringkasan, type: "article", images: [i.sampul ?? "/brand/asn-keren-ikon-aplikasi.svg"] },
  };
}

export default async function DetailInfo({ params }: P) {
  const { slug } = await params;
  const [i, s] = await Promise.all([detailInfo(slug), ambilSesi()]);
  if (!i) notFound();
  const masuk = s?.user.role === "PESERTA";
  const diperbarui = i.terbitAt && i.updatedAt.getTime() - i.terbitAt.getTime() > 60_000;
  return (
    <article className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 py-10 md:px-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/info" />}>Info Rekrutmen</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{KATEGORI[i.kategori]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <header className="flex flex-col gap-3">
        <span className="w-fit rounded-sm border border-info px-2 py-0.5 type-caption font-semibold text-info">{KATEGORI[i.kategori]}</span>
        <h1 className="type-h1">{i.judul}</h1>
        <p className="type-small text-text-muted">
          {i.terbitAt ? `Terbit ${formatTanggal(i.terbitAt)}` : null}
          {diperbarui ? ` · Diperbarui ${formatTanggal(i.updatedAt)}` : null}
        </p>
        {i.kategori === "JADWAL" && i.tanggalAcara ? <p className="font-semibold">Tanggal acara: {formatTanggal(i.tanggalAcara)}</p> : null}
      </header>
      {i.sampul ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={i.sampul} alt="" className="w-full rounded-lg border border-border" />
      ) : null}
      <HtmlAman html={i.isi} className="type-body" />
      <aside className="flex flex-col gap-2 rounded-lg border-2 border-info p-4">
        <p className="font-semibold">Sumber Resmi</p>
        <a href={i.sumberUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-primary">
          {i.sumberUrl} <ExternalLinkIcon className="size-4 shrink-0" aria-hidden />
        </a>
      </aside>
      <section className="flex flex-col items-start gap-3 rounded-lg border border-border bg-surface p-6 md:flex-row md:items-center">
        <p className="flex-1 type-h3">Siap menghadapi SKD? Coba tryout gratis.</p>
        <Link href={masuk ? "/tryout" : "/daftar"} className={buttonVariants({ size: "lg" })}>
          Coba Tryout Gratis
        </Link>
      </section>
    </article>
  );
}
