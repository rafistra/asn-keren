"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/utils";

type Baris = { peringkat: number; nama: string; skorTotal: number; skorTwk: number; skorTiu: number; skorTkp: number; memenuhiPg: boolean; milikSaya: boolean };

function BarisTabel({ b, buka, onToggle }: { b: Baris; buka: boolean; onToggle: () => void }) {
  return (
    <>
      <tr
        className={cn("border-b border-border", b.milikSaya && "bg-surface outline-2 -outline-offset-2 outline-primary")}
        aria-current={b.milikSaya ? "true" : undefined}
      >
        <td className="p-3 font-semibold tabular-nums">{b.peringkat}</td>
        <td className="p-3">
          <button type="button" className="min-h-11 text-left md:pointer-events-none" onClick={onToggle} aria-expanded={buka}>
            {b.nama}
            {b.milikSaya ? <span className="ml-2 type-caption text-primary">(Anda)</span> : null}
          </button>
        </td>
        <td className="p-3 font-semibold tabular-nums">{b.skorTotal}</td>
        <td className="hidden p-3 tabular-nums md:table-cell">{b.skorTwk}</td>
        <td className="hidden p-3 tabular-nums md:table-cell">{b.skorTiu}</td>
        <td className="hidden p-3 tabular-nums md:table-cell">{b.skorTkp}</td>
        <td className={cn("p-3 type-small font-medium", b.memenuhiPg ? "text-success" : "text-danger")}>{b.memenuhiPg ? "Memenuhi" : "Belum Memenuhi"}</td>
      </tr>
      {buka ? (
        <tr className="border-b border-border md:hidden">
          <td colSpan={4} className="px-3 pb-3 type-small text-text-muted">
            TWK {b.skorTwk} · TIU {b.skorTiu} · TKP {b.skorTkp}
          </td>
        </tr>
      ) : null}
    </>
  );
}

/** FR-HSL-004: tabel 100 besar; di mobile kolom subtes dilihat dengan mengetuk baris. */
export function TabelRanking({ atas, milik }: { atas: Baris[]; milik: Baris | null }) {
  const [buka, setBuka] = useState<number | null>(null);
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full type-small">
        <thead>
          <tr className="border-b border-border bg-surface text-left">
            <th className="p-3 font-semibold">Peringkat</th>
            <th className="p-3 font-semibold">Nama</th>
            <th className="p-3 font-semibold">Total</th>
            <th className="hidden p-3 font-semibold md:table-cell">TWK</th>
            <th className="hidden p-3 font-semibold md:table-cell">TIU</th>
            <th className="hidden p-3 font-semibold md:table-cell">TKP</th>
            <th className="p-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {atas.map((b) => (
            <Fragment key={b.peringkat}>
              <BarisTabel b={b} buka={buka === b.peringkat} onToggle={() => setBuka(buka === b.peringkat ? null : b.peringkat)} />
            </Fragment>
          ))}
          {milik ? (
            <>
              <tr aria-hidden>
                <td colSpan={7} className="p-2 text-center text-text-muted">⋯</td>
              </tr>
              <BarisTabel b={milik} buka={buka === milik.peringkat} onToggle={() => setBuka(buka === milik.peringkat ? null : milik.peringkat)} />
            </>
          ) : null}
          {atas.length === 0 ? (
            <tr>
              <td colSpan={7} className="p-6 text-center text-text-muted">
                Belum ada peserta yang menyelesaikan tryout ini.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
