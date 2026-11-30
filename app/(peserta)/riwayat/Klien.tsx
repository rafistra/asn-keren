"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Klik baris → halaman Hasil (FR-HSL-005). */
export function BarisRiwayat({ href, sel, lulus }: { href: string; sel: string[]; lulus: boolean }) {
  const router = useRouter();
  return (
    <tr className="cursor-pointer border-b border-border hover:bg-muted" onClick={() => router.push(href)}>
      <td className="p-3">
        <Link href={href} className="font-medium text-primary" onClick={(e) => e.stopPropagation()}>
          {sel[0]}
        </Link>
      </td>
      {sel.slice(1).map((x, i) => (
        <td key={i} className="p-3 tabular-nums">
          {x}
        </td>
      ))}
      <td className={cn("p-3 font-medium", lulus ? "text-success" : "text-danger")}>{lulus ? "Memenuhi" : "Belum Memenuhi"}</td>
    </tr>
  );
}

type T = { topikId: string; nama: string; subtes: string; jumlah: number; teks: string; slugBab: string | null };

export function SemuaTopik({ topik }: { topik: T[] }) {
  const [buka, setBuka] = useState(false);
  return (
    <div className="mt-4">
      <Button variant="link" className="px-0" aria-expanded={buka} onClick={() => setBuka((b) => !b)}>
        {buka ? "Sembunyikan Topik" : "Lihat Semua Topik"}
      </Button>
      {buka ? (
        <div className="mt-2 overflow-x-auto rounded-md border border-border">
          <table className="w-full type-small">
            <thead>
              <tr className="border-b border-border bg-surface text-left">
                <th className="p-3 font-semibold">Subtes</th>
                <th className="p-3 font-semibold">Topik</th>
                <th className="p-3 font-semibold">Soal terjawab</th>
                <th className="p-3 font-semibold">Nilai</th>
                <th className="p-3 font-semibold">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {topik.map((t) => (
                <tr key={t.topikId} className="border-b border-border">
                  <td className="p-3">{t.subtes}</td>
                  <td className="p-3">{t.nama}</td>
                  <td className="p-3 tabular-nums">{t.jumlah}</td>
                  <td className="p-3">{t.teks}</td>
                  <td className="p-3">
                    {t.slugBab ? (
                      <Link href={`/belajar/${t.slugBab}`} className="font-medium text-primary">
                        Pelajari
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
