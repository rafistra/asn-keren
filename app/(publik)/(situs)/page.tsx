import Link from "next/link";
import { BarChart3Icon, BookOpenIcon, MonitorCheckIcon, NotebookPenIcon } from "lucide-react";
import { FAQ } from "@/content/faq";
import { ambilSesi } from "@/lib/sesi";
import { formatRupiah } from "@/lib/format";
import { formatTanggal } from "@/lib/waktu";
import { infoTerbaru, KATEGORI } from "@/server/inf/layanan";
import { ambilPengaturan } from "@/server/pkt/layanan";
import { IlustrasiCat } from "@/components/peserta/IlustrasiCat";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";

const KENAPA = [
  { ikon: MonitorCheckIcon, judul: "Simulasi CAT", teks: "Satu timer untuk semua subtes, navigasi nomor soal, dan tanda ragu-ragu seperti di tempat tes." },
  { ikon: NotebookPenIcon, judul: "Pembahasan Lengkap", teks: "Setiap soal punya pembahasan, termasuk bobot setiap opsi TKP." },
  { ikon: BarChart3Icon, judul: "Ranking Peserta", teks: "Lihat posisi Anda di antara peserta lain pada tryout yang sama." },
  { ikon: BookOpenIcon, judul: "Modul Belajar", teks: "Materi per topik TWK, TIU, dan TKP, terhubung dengan topik terlemah Anda." },
];

/** FR-BRD-001: Beranda publik, dirender di server agar dapat diindeks. */
export default async function Beranda() {
  const [s, info, peng] = await Promise.all([ambilSesi(), infoTerbaru(3), ambilPengaturan()]);
  const masuk = Boolean(s && s.user.role === "PESERTA");
  const tujuanCoba = masuk ? "/tryout" : "/daftar";
  return (
    <>
      <section className="mx-auto flex w-full max-w-content flex-col items-center gap-10 px-4 pt-12 pb-16 md:px-6 lg:flex-row lg:pt-16">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <span className="w-fit rounded-sm bg-primary/10 px-2.5 py-1 type-small font-semibold text-primary">TWK · TIU · TKP</span>
          <h1 className="type-display text-[32px] leading-10 md:text-[44px] md:leading-[52px]">Latihan SKD dengan Simulasi CAT seperti Tes Asli</h1>
          <p className="type-question text-text-muted">TWK, TIU, dan TKP lengkap dengan timer, penilaian, dan passing grade terbaru.</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link href={tujuanCoba} className={buttonVariants({ size: "lg" })}>
              Coba Tryout Gratis
            </Link>
            <Link href="/paket" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Lihat Paket Premium
            </Link>
          </div>
        </div>
        <div className="w-full max-w-xl flex-1">
          <IlustrasiCat />
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-16 md:px-6">
          <h2 className="type-h2 font-display">Kenapa ASN Keren</h2>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {KENAPA.map(({ ikon: Ikon, judul, teks }) => (
              <li key={judul} className="flex flex-col gap-3 rounded-md border border-border bg-background p-6">
                <Ikon className="size-6 text-primary" strokeWidth={1.5} aria-hidden />
                <h3 className="type-h3">{judul}</h3>
                <p className="text-text-muted">{teks}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-16 md:px-6">
        <h2 className="type-h2 font-display">Pilih Paket</h2>
        <div className="grid max-w-3xl gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-lg border border-border p-6">
            <h3 className="type-h3">Gratis</h3>
            <p className="type-h1">Rp0</p>
            <ul className="flex list-disc flex-col gap-1 pl-5">
              <li>2 tryout</li>
              <li>Skor & ranking</li>
              <li>Contoh pembahasan</li>
            </ul>
            <Link href={tujuanCoba} className={buttonVariants({ variant: "outline", size: "lg", className: "mt-auto" })}>
              {masuk ? "Coba Tryout Gratis" : "Daftar Gratis"}
            </Link>
          </div>
          <div className="relative flex flex-col gap-4 rounded-lg border-2 border-accent p-6">
            <span className="absolute -top-3 left-6 rounded-sm bg-accent px-2 py-0.5 type-caption font-semibold text-on-signal">Paling Lengkap</span>
            <h3 className="type-h3">Premium</h3>
            <p>
              <span className="type-h1">{formatRupiah(peng.harga)}</span>
              <span className="text-text-muted"> / 12 bulan</span>
            </p>
            <ul className="flex list-disc flex-col gap-1 pl-5">
              <li>2 gratis + 10 tryout premium</li>
              <li>Pembahasan lengkap</li>
              <li>Modul belajar TWK, TIU, TKP</li>
              <li>Analisis kelemahan</li>
            </ul>
            <Link href="/paket" className={buttonVariants({ size: "lg", className: "mt-auto" })}>
              Lihat Paket Premium
            </Link>
          </div>
        </div>
      </section>

      {info.length > 0 ? (
        <section className="border-y border-border bg-surface">
          <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-16 md:px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="type-h2 font-display">Info Rekrutmen Terbaru</h2>
              <Link href="/info" className="font-semibold text-primary">
                Lihat Semua
              </Link>
            </div>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {info.map((i) => (
                <li key={i.id}>
                  <Link href={`/info/${i.slug}`} className="flex h-full flex-col gap-2 rounded-md border border-border bg-background p-5 text-text no-underline shadow-sm hover:border-primary">
                    <span className="type-caption font-semibold tracking-wide text-info uppercase">{KATEGORI[i.kategori]}</span>
                    <span className="type-h3">{i.judul}</span>
                    {i.terbitAt ? <span className="mt-auto type-small text-text-muted">{formatTanggal(i.terbitAt)}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-content px-4 py-16 md:px-6">
        <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-surface p-6 md:flex-row md:items-center md:p-8">
          <h2 className="flex-1 type-h2 font-display">Cari formasi yang sesuai jurusan Anda</h2>
          <Link href="/formasi" className={buttonVariants({ size: "lg" })}>
            Cek Formasi
          </Link>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pb-16 md:px-6">
        <h2 className="type-h2 font-display">Pertanyaan Umum</h2>
        <Accordion defaultValue={[FAQ[0].tanya]}>
          {FAQ.map((f) => (
            <AccordionItem key={f.tanya} value={f.tanya}>
              <AccordionTrigger className="min-h-11 type-body font-medium">{f.tanya}</AccordionTrigger>
              <AccordionContent className="type-body text-text-muted">{f.jawab}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
