import type { Metadata } from "next";
import Link from "next/link";
import { CheckIcon, MinusIcon } from "lucide-react";
import { ambilSesi } from "@/lib/sesi";
import { formatRupiah } from "@/lib/format";
import { formatTanggal } from "@/lib/waktu";
import { ambilPengaturan } from "@/server/pkt/layanan";
import { TombolBeliLynk } from "@/components/peserta/TombolBeliLynk";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Paket Premium",
  description: "Sekali bayar, belajar 12 bulan: tryout premium, pembahasan lengkap, modul belajar, dan analisis kelemahan.",
};

const YA = <CheckIcon className="mx-auto size-5 text-success" aria-label="Ya" role="img" />;
const TIDAK = <MinusIcon className="mx-auto size-5 text-text-muted" aria-label="Tidak" role="img" />;

const FITUR: { label: string; gratis: React.ReactNode; premium: React.ReactNode }[] = [
  { label: "Tryout", gratis: "2 tryout", premium: "2 gratis + 10 premium" },
  { label: "Skor & ranking", gratis: YA, premium: YA },
  { label: "Pembahasan", gratis: "Contoh", premium: "Lengkap" },
  { label: "Modul belajar", gratis: TIDAK, premium: YA },
  { label: "Analisis kelemahan", gratis: TIDAK, premium: YA },
];

export default async function HalamanPaket() {
  const [s, peng] = await Promise.all([ambilSesi(), ambilPengaturan()]);
  const peserta = s && s.user.role === "PESERTA" ? s : null;
  const faq = [
    {
      t: "Berapa lama nomor transaksi bisa diklaim?",
      j: "Nomor transaksi tidak kedaluwarsa dan bisa diklaim kapan saja, tetapi hanya satu kali. Masa aktif 12 bulan dihitung sejak nomor diklaim.",
    },
    {
      t: "Saya kehilangan nomor transaksi",
      j: `Cari email bukti pembayaran dari Lynk.id di kotak masuk atau folder spam. Jika tetap tidak ditemukan, kirim email ke ${env.EMAIL_BANTUAN} dari alamat email yang Anda pakai saat membayar, dan kami akan memeriksanya.`,
    },
    {
      t: "Apakah bisa dipakai di 2 perangkat?",
      j: "Bisa. Satu akun dapat masuk di maksimal 2 perangkat sekaligus. Masuk di perangkat ketiga akan mengeluarkan perangkat yang paling lama tidak dipakai.",
    },
  ];
  return (
    <div className="mx-auto flex w-full max-w-[880px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="type-h1 font-display">Paket Premium</h1>
        <p className="text-text-muted">Sekali bayar, belajar 12 bulan.</p>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-separate border-spacing-0 type-body">
          <thead>
            <tr>
              <th className="p-3 text-left font-semibold">
                <span className="sr-only">Fitur</span>
              </th>
              <th className="w-1/3 p-3 text-center font-semibold">Gratis</th>
              <th className="w-1/3 rounded-t-lg border-x-2 border-t-2 border-accent p-3 text-center font-semibold">Premium</th>
            </tr>
          </thead>
          <tbody>
            {FITUR.map((f, i) => (
              <tr key={f.label}>
                <th scope="row" className="border-t border-border p-3 text-left font-medium">
                  {f.label}
                </th>
                <td className="border-t border-border p-3 text-center">{f.gratis}</td>
                <td className={`border-x-2 border-t border-x-accent border-t-border p-3 text-center font-medium ${i === FITUR.length - 1 ? "rounded-b-lg border-b-2 border-b-accent" : ""}`}>
                  {f.premium}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface p-6 text-center md:p-8">
        <p className="type-h1 tabular-nums">{formatRupiah(peng.harga)}</p>
        <p className="text-text-muted">sekali bayar, aktif 12 bulan sejak aktivasi</p>
        <div className="mt-2 flex flex-col items-center gap-3">
          {!peserta ? (
            <Link href="/daftar?next=/paket" className={buttonVariants({ size: "lg" })}>
              Daftar untuk Membeli
            </Link>
          ) : peserta.peran === "PRM" ? (
            <>
              <p className="font-medium text-accent">Premium aktif s.d. {formatTanggal(peserta.user.premiumSampai!)}</p>
              <TombolBeliLynk url={peng.urlProdukLynk} label="Perpanjang di Lynk.id" />
              <Link href="/paket/klaim" className="type-small font-medium text-primary">
                Sudah bayar? Klaim di sini
              </Link>
            </>
          ) : (
            <>
              <TombolBeliLynk url={peng.urlProdukLynk} />
              <Link href="/paket/klaim" className="inline-flex min-h-11 items-center type-small font-medium text-primary">
                Sudah bayar? Klaim di sini
              </Link>
            </>
          )}
        </div>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="type-h2 font-display">Cara Membeli</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {["1. Bayar di Lynk.id", "2. Salin nomor transaksi dari email bukti pembayaran Lynk.id", "3. Masukkan nomor transaksi di halaman Klaim"].map((l) => (
            <li key={l} className="rounded-lg border border-border p-4 font-medium">
              {l}
            </li>
          ))}
        </ol>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="type-h2 font-display">Pertanyaan Pembayaran</h2>
        <Accordion>
          {faq.map((f) => (
            <AccordionItem key={f.t} value={f.t}>
              <AccordionTrigger className="min-h-11 type-body font-medium">{f.t}</AccordionTrigger>
              <AccordionContent className="type-body text-text-muted">{f.j}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
