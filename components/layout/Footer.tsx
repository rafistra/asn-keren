import Link from "next/link";
import { env } from "@/lib/env";
import { Wordmark } from "@/components/brand/Logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto flex max-w-content flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex flex-col gap-1">
          <Wordmark />
          <p className="type-small text-text-muted">ASN Keren tidak berafiliasi dengan BKN atau KemenPAN-RB.</p>
        </div>
        <nav aria-label="Tautan footer" className="flex flex-wrap gap-x-6 gap-y-2 type-small">
          <Link href="/syarat-ketentuan" className="inline-flex min-h-11 items-center text-text hover:text-primary">
            Syarat & Ketentuan
          </Link>
          <Link href="/kebijakan-privasi" className="inline-flex min-h-11 items-center text-text hover:text-primary">
            Kebijakan Privasi
          </Link>
          <a href={`mailto:${env.EMAIL_BANTUAN}`} className="inline-flex min-h-11 items-center text-text hover:text-primary">
            {env.EMAIL_BANTUAN}
          </a>
        </nav>
      </div>
    </footer>
  );
}
