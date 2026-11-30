import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dropdown native bergaya token. Dipakai untuk filter dan form sederhana. */
export function Pilih({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className={cn("relative", className)}>
      <select
        className="h-11 w-full appearance-none rounded-sm border border-input bg-background pr-10 pl-3 type-small text-text outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive"
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
    </div>
  );
}
