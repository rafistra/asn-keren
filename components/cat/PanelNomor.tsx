"use client";

import { cn } from "@/lib/utils";

export type StatusNomor = "aktif" | "terjawab" | "ragu" | "belum";

const LABEL_STATUS: Record<StatusNomor, string> = {
  aktif: "sedang dibuka",
  terjawab: "terjawab",
  ragu: "ragu-ragu",
  belum: "belum dijawab",
};

/**
 * Tombol nomor soal. Status dibedakan dengan bentuk, tidak hanya warna (CLAUDE.md §6, NFR-005):
 * aktif = isi primary + ring, terjawab = isi success, ragu = isi warning + segitiga sudut, belum = garis saja.
 */
export function TombolNomor({
  nomor,
  status,
  ragu,
  onClick,
  labelStatus,
}: {
  nomor: number;
  status: StatusNomor;
  ragu?: boolean;
  onClick: () => void;
  labelStatus?: string;
}) {
  const tampilRagu = status === "ragu" || (status === "aktif" && ragu);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Soal ${nomor}, ${labelStatus ?? LABEL_STATUS[status]}${status === "aktif" && ragu ? ", ragu-ragu" : ""}`}
      aria-current={status === "aktif" ? "true" : undefined}
      className={cn(
        "relative inline-flex h-11 min-w-11 items-center justify-center overflow-hidden rounded-sm type-small font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        status === "aktif" && "bg-primary text-on-primary ring-2 ring-primary ring-offset-2 ring-offset-background",
        status === "terjawab" && "bg-success text-on-signal",
        status === "ragu" && "bg-warning text-on-signal",
        status === "belum" && "border border-text-muted bg-background text-text",
      )}
    >
      {nomor}
      {tampilRagu ? (
        <span aria-hidden className="absolute top-0 right-0 size-0 border-t-[12px] border-l-[12px] border-t-on-signal border-l-transparent" />
      ) : null}
    </button>
  );
}

export function LegendaNomor() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 type-caption text-text-muted" aria-label="Keterangan warna nomor">
      <li className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-[3px] bg-primary ring-1 ring-primary ring-offset-1 ring-offset-background" aria-hidden />
        Aktif
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-[3px] bg-success" aria-hidden />
        Terjawab
      </li>
      <li className="flex items-center gap-1.5">
        <span className="relative size-3.5 overflow-hidden rounded-[3px] bg-warning" aria-hidden>
          <span className="absolute top-0 right-0 size-0 border-t-[6px] border-l-[6px] border-t-on-signal border-l-transparent" />
        </span>
        Ragu-ragu
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-[3px] border border-text-muted" aria-hidden />
        Belum
      </li>
    </ul>
  );
}

export type ItemNomor = { nomor: number; indeks: number; subtes: string; status: StatusNomor; ragu?: boolean; labelStatus?: string };

/** Grid nomor dikelompokkan per subtes (FR-TRY-004). */
export function GridNomor({ item, onPilih }: { item: ItemNomor[]; onPilih: (indeks: number) => void }) {
  return (
    <div className="flex flex-col gap-4">
      {["TWK", "TIU", "TKP"].map((s) => {
        const grup = item.filter((x) => x.subtes === s);
        if (grup.length === 0) return null;
        return (
          <div key={s} className="flex flex-col gap-2">
            <h3 className="type-caption font-semibold tracking-wide text-text-muted">{s}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1.5">
              {grup.map((x) => (
                <TombolNomor key={x.nomor} nomor={x.nomor} status={x.status} ragu={x.ragu} labelStatus={x.labelStatus} onClick={() => onPilih(x.indeks)} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
