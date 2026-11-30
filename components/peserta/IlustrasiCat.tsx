import { TimerIcon } from "lucide-react";
import { TombolNomor, type StatusNomor } from "@/components/cat/PanelNomor";

const STATUS: StatusNomor[] = ["terjawab", "terjawab", "ragu", "terjawab", "aktif", "belum", "belum", "terjawab", "belum", "belum", "belum", "belum"];

/** Ilustrasi Layar CAT untuk hero Beranda (dekoratif, dibuat dari komponen yang sama). */
export function IlustrasiCat() {
  return (
    <div aria-hidden className="pointer-events-none flex w-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-md select-none">
      <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3">
        <span className="flex-1 truncate type-small font-semibold">Tryout SKD #2</span>
        <span className="flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1">
          <TimerIcon className="size-4" strokeWidth={1.5} />
          <span className="type-timer">01:23:45</span>
        </span>
        <span className="rounded-md bg-danger px-3 py-1.5 type-caption font-semibold text-on-signal">Akhiri Tes</span>
      </div>
      <div className="flex gap-4 p-4">
        <div className="flex flex-1 flex-col gap-3 rounded-md border border-border bg-surface p-4">
          <span className="type-caption font-semibold text-text-muted">Soal nomor 5 · TWK</span>
          <span className="type-small">Sikap yang paling mencerminkan sila ketiga Pancasila adalah…</span>
          {["A", "B", "C", "D"].map((l, i) => (
            <span key={l} className={`flex items-center gap-2 rounded-md border px-3 py-2 type-caption ${i === 1 ? "border-primary ring-1 ring-primary" : "border-border"}`}>
              <span className={`inline-flex size-5 items-center justify-center rounded-full border text-[10px] font-semibold ${i === 1 ? "border-primary bg-primary text-on-primary" : "border-text-muted"}`}>{l}</span>
              <span className="h-2 flex-1 rounded-full bg-border" />
            </span>
          ))}
        </div>
        <div className="hidden w-44 grid-cols-4 content-start gap-1.5 sm:grid">
          {STATUS.map((s, i) => (
            <TombolNomor key={i} nomor={i + 1} status={s} />
          ))}
        </div>
      </div>
    </div>
  );
}
