import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenIcon, CheckCircle2Icon } from "lucide-react";
import { wajibPeserta } from "@/lib/sesi";
import { SUBTES, type SubtesT } from "@/lib/soal";
import { daftarBab, progresPerSubtes } from "@/server/mdl/layanan";
import { StateKosong } from "@/components/pola/StateKosong";
import { IkonGembok } from "@/components/peserta/Lencana";
import { PanelTerkunci } from "@/components/peserta/PanelTerkunci";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Modul Belajar" };

export default async function HalamanBelajar({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const subtes: SubtesT = (SUBTES as readonly string[]).includes((tab ?? "").toUpperCase()) ? ((tab ?? "").toUpperCase() as SubtesT) : "TWK";
  const s = await wajibPeserta("/belajar" + (tab ? `?tab=${tab}` : ""));
  const [{ premium, bab }, progres] = await Promise.all([daftarBab(s.user, subtes), progresPerSubtes(s.user.id)]);
  const p = progres.find((x) => x.subtes === subtes)!;
  return (
    <div className="mx-auto w-full max-w-[880px] px-4 py-8 md:px-6">
      <h1 className="type-h1">Modul Belajar</h1>
      <nav aria-label="Subtes" className="mt-6 flex border-b border-border">
        {SUBTES.map((x) => (
          <Link
            key={x}
            href={`/belajar?tab=${x.toLowerCase()}`}
            scroll={false}
            aria-current={x === subtes ? "page" : undefined}
            className={cn("inline-flex min-h-11 items-center border-b-2 px-4 type-small font-medium no-underline", x === subtes ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text")}
          >
            {x}
          </Link>
        ))}
      </nav>
      <div className="mt-6">
        {premium ? (
          p.total > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="type-small font-medium">
                {p.selesai} dari {p.total} bab selesai
              </p>
              <div className="h-2 rounded-full bg-border" role="progressbar" aria-valuemin={0} aria-valuemax={p.total} aria-valuenow={p.selesai} aria-label={`Progres ${subtes}`}>
                <div className="h-2 rounded-full bg-success" style={{ width: `${(p.selesai / p.total) * 100}%` }} />
              </div>
            </div>
          ) : null
        ) : (
          <PanelTerkunci pesan="Materi lengkap tersedia di Paket Premium." />
        )}
      </div>
      {bab.length === 0 ? (
        <StateKosong ikon={BookOpenIcon} judul="Materi segera hadir" subjudul="Materi subtes ini sedang disiapkan." />
      ) : (
        <ol className="mt-6 flex flex-col gap-3">
          {bab.map((b) => (
            <li key={b.id}>
              <Link href={`/belajar/${b.slug}`} className="flex items-start gap-4 rounded-lg border border-border bg-surface p-4 text-text no-underline shadow-sm hover:border-primary">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-text-muted type-small font-semibold">{b.nomor}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold">{b.judul}</span>
                  <span className="type-small text-text-muted">{b.ringkasan}</span>
                  <span className="type-caption text-text-muted">±{b.estimasiMenit} menit</span>
                </span>
                {!premium ? (
                  <IkonGembok className="size-5 shrink-0 text-text-muted" />
                ) : b.selesai ? (
                  <span className="inline-flex shrink-0 items-center gap-1 type-small font-medium text-success">
                    <CheckCircle2Icon className="size-4" aria-hidden /> Selesai
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
