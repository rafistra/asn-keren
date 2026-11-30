import { cn } from "@/lib/utils";

/** Kartu tengah lebar maks. 420px untuk halaman autentikasi (wireframe §3.3). */
export function KartuAuth({ children, className, lebar = 420 }: { children: React.ReactNode; className?: string; lebar?: number }) {
  return (
    <div
      className={cn("w-full rounded-lg border border-border bg-surface p-4 shadow-sm md:p-6", className)}
      style={{ maxWidth: lebar }}
    >
      {children}
    </div>
  );
}

export function PemisahAtau() {
  return (
    <div className="my-4 flex items-center gap-3 type-small text-text-muted" role="separator">
      <span className="h-px flex-1 bg-border" />
      atau
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
