import type { LucideIcon } from "lucide-react";
import { InboxIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** §2.4 state kosong: ikon garis + judul + subjudul + CTA opsional, di tengah area konten. */
export function StateKosong({
  judul,
  subjudul,
  ikon: Ikon = InboxIcon,
  aksi,
  className,
}: {
  judul: string;
  subjudul: string;
  ikon?: LucideIcon;
  aksi?: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" className={cn("mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-12 text-center", className)}>
      <Ikon className="size-10 text-text-muted" strokeWidth={1.5} aria-hidden />
      <h2 className="type-h3">{judul}</h2>
      <p className="text-text-muted">{subjudul}</p>
      {aksi ? <div className="mt-2">{aksi}</div> : null}
    </div>
  );
}
