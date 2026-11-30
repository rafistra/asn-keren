import { cn } from "@/lib/utils";

/** Bar progres skor terhadap passing grade (success jika memenuhi, danger jika belum). */
export function BarSkor({ skor, pg, maks, label }: { skor: number; pg: number; maks: number; label: string }) {
  const lulus = skor >= pg;
  const pct = Math.max(0, Math.min(100, (skor / Math.max(1, maks)) * 100));
  const pgPct = Math.max(0, Math.min(100, (pg / Math.max(1, maks)) * 100));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={maks}
      aria-valuenow={skor}
      aria-valuetext={`${skor} dari ${maks}, passing grade ${pg}`}
      className="relative h-2 rounded-full bg-border"
    >
      <div className={cn("h-2 rounded-full", lulus ? "bg-success" : "bg-danger")} style={{ width: `${pct}%` }} />
      <div className="absolute -top-1 h-4 w-0.5 bg-text" style={{ left: `${pgPct}%` }} aria-hidden title={`Passing grade ${pg}`} />
    </div>
  );
}
