import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Logo ASN Keren: mark dari public/brand + wordmark teks (README design system).
 * Mark ≥ 32px memakai sudut ragu-ragu; 16–31px memakai varian favicon.
 */
export function LogoMark({ ukuran = 32, className }: { ukuran?: number; className?: string }) {
  if (ukuran < 32) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/brand/asn-keren-favicon.svg" width={ukuran} height={ukuran} alt="" aria-hidden className={className} />;
  }
  return (
    <span className={cn("inline-flex shrink-0", className)} style={{ width: ukuran, height: ukuran }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/asn-keren-mark.svg" width={ukuran} height={ukuran} alt="" className="dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/asn-keren-mark-gelap.svg" width={ukuran} height={ukuran} alt="" className="hidden dark:block" />
    </span>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("type-wordmark text-text whitespace-nowrap", className)}>
      ASN <span className="text-primary">Keren</span>
    </span>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label="ASN Keren, ke halaman utama"
      className={cn("inline-flex min-h-11 items-center gap-[10px] rounded-md no-underline", className)}
    >
      <LogoMark ukuran={32} />
      <Wordmark />
    </Link>
  );
}
