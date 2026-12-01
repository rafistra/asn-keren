import { CheckIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** `html`: teks opsi berumus yang sudah dirender di server (lib/rumus.ts); null bila teks biasa. */
export type OpsiTampil = { label: string; teks: string; html?: string | null; gambar?: string | null };

function TeksOpsi({ o }: { o: OpsiTampil }) {
  return o.html ? <span className="teks-opsi" dangerouslySetInnerHTML={{ __html: o.html }} /> : <>{o.teks}</>;
}

/** Konten HTML soal yang sudah disanitasi di server. */
export function HtmlAman({ html, className }: { html: string; className?: string }) {
  return <div className={cn("konten-kaya", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function KepalaSoal({ nomor, subtes, ekstra }: { nomor: number; subtes: string; ekstra?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 type-small font-semibold text-text-muted">
      <span>Soal nomor {nomor}</span>
      <span aria-hidden>·</span>
      <span>{subtes}</span>
      {ekstra}
    </div>
  );
}

/** Baris opsi Layar CAT: bisa diklik di seluruh lebarnya (FR-TRY-003). */
export function OpsiCat({ opsi, dipilih, onPilih, nama }: { opsi: OpsiTampil[]; dipilih: string | null; onPilih?: (l: string) => void; nama: string }) {
  return (
    <div role="radiogroup" aria-label="Pilihan jawaban" className="flex flex-col gap-3">
      {opsi.map((o) => {
        const aktif = dipilih === o.label;
        return (
          <label
            key={o.label}
            className={cn(
              "flex min-h-12 cursor-pointer items-start gap-3 rounded-md border px-4 py-3 type-question transition-colors",
              aktif ? "border-primary bg-primary/10 ring-1 ring-primary" : "border-border hover:border-text-muted",
            )}
          >
            <input type="radio" name={nama} value={o.label} checked={aktif} onChange={() => onPilih?.(o.label)} className="sr-only" />
            <span
              aria-hidden
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full border type-small font-semibold",
                aktif ? "border-primary bg-primary text-on-primary" : "border-text-muted text-text",
              )}
            >
              {o.label}
            </span>
            <span className="min-w-0 flex-1 pt-0.5">
              <span className="sr-only">{o.label}. </span>
              <TeksOpsi o={o} />
              {o.gambar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.gambar} alt={`Gambar opsi ${o.label}`} className="mt-2 max-h-48 rounded-md" />
              ) : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** Opsi di Pembahasan dengan penanda kunci/salah/bobot (FR-HSL-002). */
export function OpsiPembahasan({
  opsi,
  jawaban,
  subtes,
  kunci,
  bobot,
  tampilkanKunci,
  benar,
}: {
  opsi: OpsiTampil[];
  jawaban: string | null;
  subtes: string;
  kunci?: string | null;
  bobot?: Record<string, number> | null;
  tampilkanKunci: boolean;
  benar?: boolean | null;
}) {
  return (
    <ul className="flex flex-col gap-3">
      {opsi.map((o) => {
        const dipilih = jawaban === o.label;
        const isKunci = tampilkanKunci && subtes !== "TKP" && kunci === o.label;
        const salah = subtes !== "TKP" && dipilih && (tampilkanKunci ? kunci !== o.label : benar === false);
        const benarTanpaKunci = subtes !== "TKP" && dipilih && !tampilkanKunci && benar === true;
        return (
          <li
            key={o.label}
            className={cn(
              "flex items-start gap-3 rounded-md border px-4 py-3 type-question",
              isKunci || benarTanpaKunci ? "border-success ring-1 ring-success" : salah ? "border-danger ring-1 ring-danger" : dipilih ? "border-primary ring-1 ring-primary" : "border-border",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full border type-small font-semibold",
                isKunci || benarTanpaKunci ? "border-success bg-success text-on-signal" : salah ? "border-danger bg-danger text-on-signal" : dipilih ? "border-primary bg-primary text-on-primary" : "border-text-muted",
              )}
            >
              {isKunci || benarTanpaKunci ? <CheckIcon className="size-4" /> : salah ? <XIcon className="size-4" /> : o.label}
            </span>
            <span className="min-w-0 flex-1 pt-0.5">
              <span className="sr-only">{o.label}. </span>
              <TeksOpsi o={o} />
              {o.gambar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.gambar} alt={`Gambar opsi ${o.label}`} className="mt-2 max-h-48 rounded-md" />
              ) : null}
              <span className="mt-1 flex flex-wrap gap-2 type-small font-medium">
                {dipilih ? <span className="text-primary">Jawaban Anda</span> : null}
                {isKunci ? <span className="text-success">Kunci jawaban</span> : null}
                {salah ? <span className="text-danger">Salah</span> : null}
                {benarTanpaKunci ? <span className="text-success">Benar</span> : null}
                {subtes === "TKP" && tampilkanKunci && bobot ? <span className="text-text-muted">Bobot {bobot[o.label]}</span> : null}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
