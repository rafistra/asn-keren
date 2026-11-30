import type { Metadata } from "next";
import Link from "next/link";
import { HistoryIcon } from "lucide-react";
import { bolehAkses } from "@/lib/akses";
import { wajibPeserta } from "@/lib/sesi";
import { formatTanggal } from "@/lib/waktu";
import { analisisKelemahan, formatNilaiTopik, riwayat, trenSkor } from "@/server/hsl/layanan";
import { halamanDari, Paginasi } from "@/components/pola/Paginasi";
import { StateKosong } from "@/components/pola/StateKosong";
import { GrafikTren } from "@/components/peserta/GrafikTren";
import { PanelTerkunci } from "@/components/peserta/PanelTerkunci";
import { buttonVariants } from "@/components/ui/button";
import { BarisRiwayat, SemuaTopik } from "./Klien";

export const metadata: Metadata = { title: "Riwayat & Analisis" };

export default async function HalamanRiwayat({ searchParams }: { searchParams: Promise<{ halaman?: string }> }) {
  const q = await searchParams;
  const s = await wajibPeserta("/riwayat");
  const halaman = halamanDari(q.halaman);
  const premium = bolehAkses(s.user, "PREMIUM");
  const [r, tren, analisis] = await Promise.all([riwayat(s.user.id, halaman), trenSkor(s.user.id), premium ? analisisKelemahan(s.user.id) : Promise.resolve(null)]);
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8 md:px-6">
      <h1 className="type-h1">Riwayat & Analisis</h1>
      {r.total === 0 ? (
        <StateKosong
          ikon={HistoryIcon}
          judul="Belum ada riwayat"
          subjudul="Hasil tryout Anda akan muncul di sini."
          aksi={
            <Link href="/tryout" className={buttonVariants()}>
              Mulai Tryout
            </Link>
          }
        />
      ) : (
        <>
          <section className="rounded-lg border border-border p-4 md:p-6">
            <h2 className="mb-4 type-h3">Topik yang Perlu Diperkuat</h2>
            {!analisis ? (
              <PanelTerkunci pesan="Analisis topik terlemah tersedia di Paket Premium." />
            ) : analisis.terlemah.length === 0 ? (
              <p className="text-text-muted">Data belum cukup. Kerjakan lebih banyak soal agar topik terlemah bisa dianalisis.</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-3">
                {analisis.terlemah.map((t) => (
                  <li key={t.topikId} className="flex flex-col gap-1 rounded-md border border-border bg-surface p-4">
                    <span className="type-caption font-semibold text-text-muted">{t.subtes}</span>
                    <span className="font-semibold">{t.nama}</span>
                    <span className="type-small">{formatNilaiTopik(t)}</span>
                    {t.slugBab ? (
                      <Link href={`/belajar/${t.slugBab}`} className="mt-1 type-small font-semibold text-primary">
                        Pelajari
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {analisis ? <SemuaTopik topik={analisis.semua.map((t) => ({ ...t, teks: formatNilaiTopik(t) }))} /> : null}
          </section>
          <section className="rounded-lg border border-border p-4 md:p-6">
            <h2 className="mb-4 type-h3">Tren Skor Total</h2>
            <GrafikTren titik={tren.titik} ambang={tren.ambang} />
          </section>
          <section>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full type-small">
                <thead>
                  <tr className="border-b border-border bg-surface text-left">
                    {["Tryout", "Tanggal", "Percobaan", "Total", "TWK", "TIU", "TKP", "Status"].map((h) => (
                      <th key={h} className="p-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.baris.map((b) => (
                    <BarisRiwayat
                      key={b.id}
                      href={`/hasil/${b.id}`}
                      sel={[b.paket.nama, formatTanggal(b.ditutupAt ?? b.mulaiAt), `Ke-${b.percobaanKe}`, String(b.skorTotal ?? 0), String(b.skorTwk ?? 0), String(b.skorTiu ?? 0), String(b.skorTkp ?? 0)]}
                      lulus={Boolean(b.memenuhiPg)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <Paginasi halaman={halaman} total={r.total} dasar="/riwayat" />
          </section>
        </>
      )}
    </div>
  );
}
