import type { Metadata } from "next";
import Link from "next/link";
import { NewspaperIcon } from "lucide-react";
import { formatTanggal, tanggalWita } from "@/lib/waktu";
import { daftarInfo, jadwalTerdekat, KATEGORI, type Kategori } from "@/server/inf/layanan";
import { halamanDari, Paginasi } from "@/components/pola/Paginasi";
import { StateKosong } from "@/components/pola/StateKosong";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Info Rekrutmen CPNS",
  description: "Pengumuman, jadwal seleksi, dan tips CPNS terbaru dengan tautan ke sumber resmi.",
};

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export default async function HalamanInfo({ searchParams }: { searchParams: Promise<{ kategori?: string; halaman?: string }> }) {
  const q = await searchParams;
  const kategori = (q.kategori ?? "").toUpperCase() in KATEGORI ? ((q.kategori ?? "").toUpperCase() as Kategori) : undefined;
  const halaman = halamanDari(q.halaman);
  const [{ total, baris }, jadwal] = await Promise.all([daftarInfo(kategori, halaman), jadwalTerdekat()]);
  const chip = (k: Kategori | undefined, label: string) => (
    <Link
      key={label}
      href={k ? `/info?kategori=${k.toLowerCase()}` : "/info"}
      scroll={false}
      aria-current={kategori === k ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full border px-4 type-small font-medium no-underline",
        kategori === k ? "border-text bg-text text-bg" : "border-border text-text hover:bg-muted",
      )}
    >
      {label}
    </Link>
  );
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-8 px-4 py-10 md:px-6">
      <h1 className="type-h1">Info Rekrutmen CPNS</h1>
      {jadwal.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="type-h3">Jadwal Terdekat</h2>
          <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
            {jadwal.map((j) => {
              const t = tanggalWita(j.tanggalAcara!);
              return (
                <li key={j.id} className="flex items-center gap-4 p-4">
                  <span className="flex w-14 shrink-0 flex-col items-center rounded-md bg-primary/10 py-1 text-primary">
                    <span className="type-h2 leading-none">{t.hari}</span>
                    <span className="type-caption font-semibold">{BULAN[t.bulan]}</span>
                  </span>
                  <Link href={`/info/${j.slug}`} className="flex-1 font-semibold text-text hover:text-primary">
                    {j.judul}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <nav aria-label="Kategori" className="flex flex-wrap gap-2">
        {chip(undefined, "Semua")}
        {(Object.keys(KATEGORI) as Kategori[]).map((k) => chip(k, KATEGORI[k]))}
      </nav>
      {baris.length === 0 ? (
        <StateKosong ikon={NewspaperIcon} judul="Belum ada info" subjudul="Info rekrutmen akan muncul di sini." />
      ) : (
        <>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {baris.map((i) => (
              <li key={i.id}>
                <Link href={`/info/${i.slug}`} className="flex h-full flex-col gap-2 rounded-lg border border-border bg-surface p-5 text-text no-underline shadow-sm hover:border-primary">
                  <span className="w-fit rounded-sm border border-info px-2 py-0.5 type-caption font-semibold text-info">{KATEGORI[i.kategori]}</span>
                  <span className="type-h3">{i.judul}</span>
                  <span className="type-small text-text-muted">{i.ringkasan}</span>
                  {i.terbitAt ? <span className="mt-auto pt-2 type-caption text-text-muted">{formatTanggal(i.terbitAt)}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
          <Paginasi halaman={halaman} total={total} dasar="/info" params={{ kategori: q.kategori }} />
        </>
      )}
    </div>
  );
}
