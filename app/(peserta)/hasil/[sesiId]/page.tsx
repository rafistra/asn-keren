import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2Icon, TrophyIcon, XCircleIcon } from "lucide-react";
import { bolehAkses } from "@/lib/akses";
import { teksSelisih } from "@/lib/penilaian";
import { wajibPeserta } from "@/lib/sesi";
import { formatDurasi, formatTanggal } from "@/lib/waktu";
import { ambilHasil } from "@/server/hsl/layanan";
import { PESAN_TRY } from "@/server/try/layanan";
import { Banner } from "@/components/pola/Alert";
import { BarSkor } from "@/components/peserta/BarSkor";
import { TombolKerjakanLagi } from "@/components/peserta/TombolKerjakanLagi";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Hasil Tryout" };

export default async function HalamanHasil({ params, searchParams }: { params: Promise<{ sesiId: string }>; searchParams: Promise<{ waktuHabis?: string }> }) {
  const { sesiId } = await params;
  const { waktuHabis } = await searchParams;
  const s = await wajibPeserta(`/hasil/${sesiId}`);
  const h = await ambilHasil(s.user, sesiId);
  // FR-HSL-001: selain pemilik sesi mendapat 404.
  if (!h) notFound();
  if (h.berjalan) redirect(`/tryout/${h.paketId}/ujian`);
  const { sesi } = h;
  const lulus = Boolean(sesi.memenuhiPg);
  const bisaUlang = h.paket.tayang && (h.paket.jenis === "GRATIS" || bolehAkses(s.user, "PREMIUM"));
  const fmt = (n: number) => n.toLocaleString("id-ID");
  return (
    <div className="mx-auto flex w-full max-w-[880px] flex-col gap-6 px-4 py-8 md:px-6">
      {waktuHabis === "1" ? <Banner jenis="info">{PESAN_TRY.waktuHabis}</Banner> : null}
      <h1 className="sr-only">Hasil Tryout</h1>
      <section className="flex flex-wrap items-center gap-6 rounded-lg border border-border p-4 md:p-6">
        <div className="flex min-w-0 flex-1 basis-72 flex-col gap-2">
          <span className={cn("inline-flex w-fit items-center gap-2 rounded-sm px-3 py-1 type-small font-semibold text-on-signal", lulus ? "bg-success" : "bg-danger")}>
            {lulus ? <CheckCircle2Icon className="size-4" aria-hidden /> : <XCircleIcon className="size-4" aria-hidden />}
            {lulus ? "Memenuhi Passing Grade" : "Belum Memenuhi Passing Grade"}
          </span>
          <p className="type-small text-text-muted">
            {h.paket.nama} · Percobaan ke-{sesi.percobaanKe} · {formatTanggal(sesi.ditutupAt ?? sesi.mulaiAt)} · {formatDurasi(sesi.durasiDetik ?? 0)}
          </p>
        </div>
        <div className="text-right">
          <p className="type-small font-semibold text-text-muted">SKOR TOTAL</p>
          <p className="type-h1 tabular-nums" style={{ fontSize: 56, lineHeight: "60px" }}>
            {fmt(sesi.skorTotal ?? 0)}
          </p>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-3">
        {h.subtes.map((x) => {
          const ok = x.skor >= x.pg;
          return (
            <section key={x.subtes} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 md:p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{x.subtes}</h2>
                <span className="type-small text-text-muted">Passing grade {x.pg}</span>
              </div>
              <p className="tabular-nums" style={{ fontSize: 36, lineHeight: "40px", fontWeight: 700 }}>
                {x.skor}
              </p>
              <BarSkor skor={x.skor} pg={x.pg} maks={x.maks} label={`Skor ${x.subtes}`} />
              <p className={cn("type-small font-semibold", ok ? "text-success" : "text-danger")}>{teksSelisih(x.skor, x.pg)}</p>
              <p className="type-small text-text-muted">
                {x.benar !== null ? `Benar ${x.benar} · Salah ${x.salah} · Kosong ${x.kosong}` : `Kosong ${x.kosong}`}
              </p>
            </section>
          );
        })}
      </div>
      <section className="flex flex-wrap items-center gap-4 rounded-lg border border-border px-4 py-4 md:px-6">
        <TrophyIcon className="size-6 text-primary" strokeWidth={1.5} aria-hidden />
        {h.peringkat ? (
          <>
            <span className="flex-1 basis-60">
              Peringkat <strong>{fmt(h.peringkat.peringkat)}</strong> dari {fmt(h.peringkat.total)} peserta
            </span>
            <Link href={`/tryout/${h.paket.id}/ranking`} className="font-semibold text-primary">
              Lihat Ranking
            </Link>
          </>
        ) : (
          <span className="flex-1">Percobaan ulang tidak masuk ranking.</span>
        )}
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/hasil/${sesi.id}/pembahasan`} className={buttonVariants({ size: "lg" })}>
          Lihat Pembahasan
        </Link>
        {bisaUlang ? <TombolKerjakanLagi paketId={h.paket.id} /> : null}
        <Link href="/dasbor" className={buttonVariants({ variant: "link", size: "lg" })}>
          Kembali ke Dasbor
        </Link>
      </div>
    </div>
  );
}
