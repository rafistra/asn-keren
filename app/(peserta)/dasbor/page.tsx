import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2Icon, ClipboardListIcon, XCircleIcon } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { wajibPeserta } from "@/lib/sesi";
import { formatHitungMundur, formatTanggal } from "@/lib/waktu";
import { dataDasbor } from "@/server/brd/layanan";
import { ambilPengaturan } from "@/server/pkt/layanan";
import { Banner } from "@/components/pola/Alert";
import { StateKosong } from "@/components/pola/StateKosong";
import { BannerVerifikasi } from "@/components/peserta/BannerVerifikasi";
import { BarSkor } from "@/components/peserta/BarSkor";
import { BadgePaket, IkonGembok } from "@/components/peserta/Lencana";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dasbor" };

export default async function Dasbor() {
  const s = await wajibPeserta("/dasbor");
  const [d, peng] = await Promise.all([dataDasbor(s.user), ambilPengaturan()]);
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8 md:px-6">
      {d.belumVerifikasi ? <BannerVerifikasi /> : null}
      {d.bannerMasaAktif !== null ? (
        <Banner
          jenis="warning"
          aksi={
            <Link href="/paket" className="inline-flex min-h-11 items-center rounded-md border border-on-signal px-3 type-small font-semibold text-on-signal no-underline">
              Perpanjang
            </Link>
          }
        >
          Paket Premium Anda berakhir dalam {d.bannerMasaAktif} hari. Perpanjang agar akses tidak terputus.
        </Banner>
      ) : null}
      <h1 className="type-h2">Halo, {d.namaDepan}</h1>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {d.berjalan ? (
            <section className="flex flex-wrap items-center gap-4 rounded-lg border-2 border-primary p-4 md:p-6">
              <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
                <p className="type-caption font-semibold tracking-wide text-primary">TRYOUT BELUM SELESAI</p>
                <h2 className="type-h3">{d.berjalan.nama}</h2>
                <p className="type-small text-text-muted">
                  Sisa waktu <span className="font-mono font-semibold text-text">{formatHitungMundur(d.berjalan.sisaMs)}</span> · {d.berjalan.terjawab} soal terjawab
                </p>
              </div>
              <Link href={`/tryout/${d.berjalan.paketId}/ujian`} className={buttonVariants({ size: "lg" })}>
                Lanjutkan
              </Link>
            </section>
          ) : null}
          {d.skorTerakhir ? (
            <section className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-4 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">Skor Terakhir · {d.skorTerakhir.nama}</h2>
                <Link href={`/hasil/${d.skorTerakhir.sesiId}`} className="type-small font-semibold text-primary">
                  Lihat Hasil
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span className="tabular-nums" style={{ fontSize: 44, lineHeight: "48px", fontWeight: 700 }}>
                  {d.skorTerakhir.total}
                </span>
                <span className={cn("inline-flex items-center gap-1.5 rounded-sm px-2 py-1 type-small font-semibold text-on-signal", d.skorTerakhir.memenuhiPg ? "bg-success" : "bg-danger")}>
                  {d.skorTerakhir.memenuhiPg ? <CheckCircle2Icon className="size-4" aria-hidden /> : <XCircleIcon className="size-4" aria-hidden />}
                  {d.skorTerakhir.memenuhiPg ? "Memenuhi Passing Grade" : "Belum Memenuhi Passing Grade"}
                </span>
              </div>
              <div className="flex flex-col gap-4">
                {d.skorTerakhir.subtes.map((x) => (
                  <div key={x.subtes} className="flex flex-col gap-2">
                    <div className="flex justify-between type-small">
                      <span className="font-semibold">{x.subtes}</span>
                      <span className={x.skor >= x.pg ? "text-success" : "text-danger"}>
                        <strong className="tabular-nums">{x.skor}</strong> / passing grade {x.pg}
                      </span>
                    </div>
                    <BarSkor skor={x.skor} pg={x.pg} maks={x.maks} label={`Skor ${x.subtes}`} />
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <section className="rounded-lg border border-border">
              <StateKosong
                ikon={ClipboardListIcon}
                judul="Belum ada tryout"
                subjudul="Mulai dari tryout gratis untuk mengukur kemampuan awal Anda."
                aksi={
                  <Link href="/tryout" className={buttonVariants()}>
                    Mulai Tryout
                  </Link>
                }
              />
            </section>
          )}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Tryout untuk Anda</h2>
              <Link href="/tryout" className="type-small font-semibold text-primary">
                Lihat Semua
              </Link>
            </div>
            {d.untukAnda.length === 0 ? (
              <p className="type-small text-text-muted">Semua tryout yang tersedia sudah pernah Anda kerjakan.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {d.untukAnda.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{p.nama}</p>
                      <p className="type-small text-text-muted">{p.info}</p>
                    </div>
                    <BadgePaket jenis={p.jenis} />
                    {p.terkunci ? (
                      <Link href="/paket" className={buttonVariants({ variant: "outline" })}>
                        <IkonGembok /> Buka Paket Premium
                      </Link>
                    ) : (
                      <Link href={`/tryout/${p.id}`} className={buttonVariants()}>
                        Mulai
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <aside className="flex w-full flex-col gap-6 lg:w-80 lg:shrink-0">
          <section className={cn("flex flex-col gap-3 rounded-lg border p-4 md:p-6", d.premium ? "border-accent" : "border-border")}>
            <p className="type-caption font-semibold tracking-wide text-text-muted">PAKET ANDA</p>
            {d.premium && d.premiumSampai ? (
              <>
                <Badge className="w-fit bg-accent text-on-signal">Premium</Badge>
                <p className="type-h3">Premium aktif s.d. {formatTanggal(d.premiumSampai)}</p>
              </>
            ) : (
              <>
                <p className="type-h3">Paket Gratis</p>
                <p className="text-text-muted">Buka 10 tryout premium, pembahasan lengkap, dan modul belajar.</p>
                <Link href="/paket" className={buttonVariants({ className: "w-full" })}>
                  Buka Paket Premium
                </Link>
                <span className="text-center type-caption text-text-muted">{formatRupiah(peng.harga)} · aktif 12 bulan</span>
              </>
            )}
          </section>
          <section className="flex flex-col gap-3 rounded-lg border border-border p-4 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Progres Belajar</h2>
              {!d.premium ? <IkonGembok className="size-4 text-text-muted" /> : null}
            </div>
            {d.premium ? (
              d.progres.map((p) => (
                <div key={p.subtes} className="flex flex-col gap-1">
                  <div className="flex justify-between type-small">
                    <span className="font-medium">{p.subtes}</span>
                    <span className="text-text-muted tabular-nums">{p.total ? Math.round((p.selesai / p.total) * 100) : 0}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-border">
                    <div className="h-2 rounded-full bg-success" style={{ width: `${p.total ? (p.selesai / p.total) * 100 : 0}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <>
                <p className="type-caption font-semibold text-text-muted">TWK · TIU · TKP</p>
                <p className="type-small text-text-muted">Modul belajar tersedia di Paket Premium.</p>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
