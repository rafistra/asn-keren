import { AlertTriangleIcon, CheckCircle2Icon, InfoIcon, OctagonAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const GAYA = {
  info: { kelas: "bg-info text-on-signal", Ikon: InfoIcon },
  danger: { kelas: "bg-danger text-on-signal", Ikon: OctagonAlertIcon },
  warning: { kelas: "bg-warning text-on-signal", Ikon: AlertTriangleIcon },
  success: { kelas: "bg-success text-on-signal", Ikon: CheckCircle2Icon },
} as const;

/** Alert berlatar token status (§2.4). */
export function Banner({
  jenis,
  children,
  aksi,
  className,
}: {
  jenis: keyof typeof GAYA;
  children: React.ReactNode;
  aksi?: React.ReactNode;
  className?: string;
}) {
  const { kelas, Ikon } = GAYA[jenis];
  return (
    <div
      role={jenis === "danger" ? "alert" : "status"}
      className={cn("flex flex-wrap items-center gap-3 rounded-md px-4 py-3 type-small font-medium", kelas, className)}
    >
      <Ikon className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
      {aksi}
    </div>
  );
}
