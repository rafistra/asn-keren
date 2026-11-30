import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { wajibAdmin } from "@/lib/sesi";
import { formatTanggalPendek } from "@/lib/waktu";
import { ringkasanAdmin } from "@/server/kon/dasbor";
import { jadwalMendatang } from "@/server/kon/pemeliharaan";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { Badge } from "@/components/ui/badge";
import { KartuPemeliharaan } from "./Pemeliharaan";

export const metadata: Metadata = { title: "Dasbor Admin" };

function KartuAngka({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="rounded-md border border-border bg-surface p-4 md:p-6">
      <p className="type-small text-text-muted">{label}</p>
      <p className="mt-1 type-h1 tabular-nums">{nilai}</p>
    </div>
  );
}

export default async function DasborAdmin() {
  await wajibAdmin();
  const [r, jadwal] = await Promise.all([ringkasanAdmin(), jadwalMendatang()]);
  const maks = Math.max(1, ...r.pendaftaran.map((p) => p.jumlah));
  const fmt = (n: number) => n.toLocaleString("id-ID");
  return (
    <>
      <JudulAdmin judul="Dasbor" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KartuAngka label="Total Pengguna" nilai={fmt(r.total)} />
        <KartuAngka label="Premium Aktif" nilai={fmt(r.premium)} />
        <KartuAngka label="Konversi" nilai={`${r.konversi.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`} />
        <KartuAngka label="Sesi Tryout 7 hari terakhir" nilai={fmt(r.sesi7)} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-md border border-border p-4 md:p-6">
          <h2 className="mb-3 type-h3">Perlu Tindakan</h2>
          <ul className="flex flex-col divide-y divide-border">
            {r.perluTindakan.map((p) => (
              <li key={p.label}>
                <Link href={p.href} className="flex min-h-11 items-center gap-3 py-2 text-text no-underline hover:text-primary">
                  <span className="flex-1">{p.label}</span>
                  <Badge className={p.jumlah > 0 ? "bg-warning text-on-signal" : ""} variant={p.jumlah > 0 ? "default" : "outline"}>
                    {p.jumlah}
                  </Badge>
                  <ChevronRightIcon className="size-4 text-text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <KartuPemeliharaan jadwal={jadwal.map((j) => ({ id: j.id, mulai: j.mulai.toISOString(), durasiMenit: j.durasiMenit, keterangan: j.keterangan }))} />
      </div>
      <section className="mt-6 rounded-md border border-border p-4 md:p-6">
        <h2 className="mb-4 type-h3">Pendaftaran Harian (30 hari)</h2>
        <div className="flex h-48 items-end gap-1" aria-hidden>
          {r.pendaftaran.map((p, i) => (
            <div key={i} className="flex h-full flex-1 flex-col justify-end" title={`${formatTanggalPendek(p.tanggal)}: ${p.jumlah}`}>
              <div className="rounded-t-sm bg-primary" style={{ height: `${(p.jumlah / maks) * 100}%`, minHeight: p.jumlah > 0 ? 2 : 0 }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between type-caption text-text-muted" aria-hidden>
          <span>{formatTanggalPendek(r.pendaftaran[0].tanggal)}</span>
          <span>{formatTanggalPendek(r.pendaftaran.at(-1)!.tanggal)}</span>
        </div>
        <table className="sr-only">
          <caption>Pendaftaran harian 30 hari terakhir</caption>
          <tbody>
            {r.pendaftaran.map((p, i) => (
              <tr key={i}>
                <th scope="row">{formatTanggalPendek(p.tanggal)}</th>
                <td>{p.jumlah}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
