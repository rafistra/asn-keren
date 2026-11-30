import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardListIcon } from "lucide-react";
import { wajibPeserta } from "@/lib/sesi";
import { daftarTryout, PESAN_TRY } from "@/server/try/layanan";
import { StateKosong } from "@/components/pola/StateKosong";
import { BadgePaket, IkonGembok } from "@/components/peserta/Lencana";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tryout SKD" };

const TAB = [
  { kunci: "semua", label: "Semua" },
  { kunci: "gratis", label: "Gratis" },
  { kunci: "premium", label: "Premium" },
] as const;

export default async function HalamanTryout({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const aktif = TAB.find((t) => t.kunci === tab)?.kunci ?? "semua";
  const s = await wajibPeserta("/tryout" + (tab ? `?tab=${tab}` : ""));
  const daftar = await daftarTryout(s.user, aktif === "gratis" ? "GRATIS" : aktif === "premium" ? "PREMIUM" : undefined);
  return (
    <div className="mx-auto w-full max-w-content px-4 py-8 md:px-6">
      <h1 className="type-h1">Tryout SKD</h1>
      <nav aria-label="Jenis tryout" className="mt-6 flex border-b border-border">
        {TAB.map((t) => (
          <Link
            key={t.kunci}
            href={t.kunci === "semua" ? "/tryout" : `/tryout?tab=${t.kunci}`}
            scroll={false}
            aria-current={aktif === t.kunci ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center border-b-2 px-4 type-small font-medium no-underline",
              aktif === t.kunci ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {daftar.length === 0 ? (
        <StateKosong ikon={ClipboardListIcon} judul={PESAN_TRY.kosongJudul} subjudul={PESAN_TRY.kosongSub} />
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {daftar.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 rounded-md border border-border bg-surface p-4 shadow-sm md:p-6">
              <div className="flex items-start justify-between gap-2">
                <h2 className="type-h3">{p.nama}</h2>
                <BadgePaket jenis={p.jenis} />
              </div>
              <p className="type-small text-text-muted">{p.info}</p>
              <p className="type-small font-medium">
                {p.status === "berjalan" ? "Sedang berjalan" : p.status === "selesai" ? `Skor terbaik: ${p.skorTerbaik}` : "Belum dikerjakan"}
              </p>
              <div className="mt-auto pt-2">
                {p.terkunci ? (
                  <Link href="/paket" className={buttonVariants({ variant: "outline" })}>
                    <IkonGembok /> Buka Paket Premium
                  </Link>
                ) : p.status === "berjalan" ? (
                  <Link href={`/tryout/${p.id}/ujian`} className={buttonVariants()}>
                    Lanjutkan
                  </Link>
                ) : (
                  <Link href={`/tryout/${p.id}`} className={buttonVariants({ variant: p.status === "selesai" ? "outline" : "default" })}>
                    {p.status === "selesai" ? "Kerjakan Lagi" : "Mulai"}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
