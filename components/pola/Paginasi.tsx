import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export { PER_HALAMAN } from "@/lib/paginasi";
import { PER_HALAMAN } from "@/lib/paginasi";

function hrefHalaman(dasar: string, params: Record<string, string | undefined>, h: number) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v && k !== "halaman") p.set(k, v);
  if (h > 1) p.set("halaman", String(h));
  const q = p.toString();
  return q ? `${dasar}?${q}` : dasar;
}

function nomorTampil(sekarang: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, sekarang - 1, sekarang, sekarang + 1]);
  const arr = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const hasil: (number | "…")[] = [];
  arr.forEach((n, i) => {
    if (i > 0 && n - arr[i - 1] > 1) hasil.push("…");
    hasil.push(n);
  });
  return hasil;
}

const kelasTombol =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-border px-3 type-small font-medium no-underline hover:bg-muted";

/** §2.4 paginasi: "Sebelumnya", nomor halaman, "Berikutnya". Di mobile hanya Sebelumnya/Berikutnya. */
export function Paginasi({
  halaman,
  total,
  dasar,
  params = {},
}: {
  halaman: number;
  total: number;
  dasar: string;
  params?: Record<string, string | undefined>;
}) {
  const jumlahHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  if (jumlahHalaman <= 1) return null;
  const sebelumnya = halaman > 1;
  const berikutnya = halaman < jumlahHalaman;
  return (
    <nav aria-label="Paginasi" className="mt-6 flex items-center justify-between gap-2 md:justify-center">
      {sebelumnya ? (
        <Link className={kelasTombol} href={hrefHalaman(dasar, params, halaman - 1)} rel="prev">
          <ChevronLeftIcon className="size-4" aria-hidden /> Sebelumnya
        </Link>
      ) : (
        <span className={cn(kelasTombol, "pointer-events-none opacity-50")} aria-disabled="true">
          <ChevronLeftIcon className="size-4" aria-hidden /> Sebelumnya
        </span>
      )}
      <ul className="hidden items-center gap-1 md:flex">
        {nomorTampil(halaman, jumlahHalaman).map((n, i) =>
          n === "…" ? (
            <li key={`e${i}`} className="px-2 text-text-muted">…</li>
          ) : (
            <li key={n}>
              <Link
                href={hrefHalaman(dasar, params, n)}
                aria-current={n === halaman ? "page" : undefined}
                className={cn(kelasTombol, n === halaman && "border-primary bg-primary text-on-primary hover:bg-primary-hover")}
              >
                {n}
              </Link>
            </li>
          ),
        )}
      </ul>
      {berikutnya ? (
        <Link className={kelasTombol} href={hrefHalaman(dasar, params, halaman + 1)} rel="next">
          Berikutnya <ChevronRightIcon className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className={cn(kelasTombol, "pointer-events-none opacity-50")} aria-disabled="true">
          Berikutnya <ChevronRightIcon className="size-4" aria-hidden />
        </span>
      )}
    </nav>
  );
}

export function halamanDari(v: string | string[] | undefined) {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n > 0 ? n : 1;
}
