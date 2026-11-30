import { cn } from "@/lib/utils";

/**
 * Checkbox native agar label `htmlFor` dan pembaca layar bekerja tanpa trik.
 * API mengikuti Checkbox shadcn: `checked` + `onCheckedChange`.
 */
export function KotakCentang({
  checked,
  onCheckedChange,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "onChange" | "checked"> & { checked?: boolean; onCheckedChange?: (c: boolean) => void }) {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onCheckedChange?.(e.target.checked)}
      className={cn("size-5 shrink-0 cursor-pointer rounded-sm accent-[var(--color-primary)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none", className)}
      {...props}
    />
  );
}
