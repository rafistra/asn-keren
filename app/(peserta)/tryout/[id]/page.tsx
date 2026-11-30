import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibPeserta } from "@/lib/sesi";
import { formatTanggal } from "@/lib/waktu";
import { detailPetunjuk } from "@/server/try/layanan";
import { BannerVerifikasi } from "@/components/peserta/BannerVerifikasi";
import { BadgePaket } from "@/components/peserta/Lencana";
import { PanelTerkunci } from "@/components/peserta/PanelTerkunci";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { TombolMulai } from "./TombolMulai";

export const metadata: Metadata = { title: "Petunjuk Tryout" };

export default async function HalamanPetunjuk({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await wajibPeserta(`/tryout/${id}`);
  const d = await detailPetunjuk(s.user, id);
  if (!d) notFound();
  const a = d.aturan;
  const penilaianTwkTiu = `Benar ${a.nilaiBenar}, salah/kosong ${a.nilaiSalah}`;
  const baris = [
    { subtes: "TWK", jumlah: a.jumlahTwk, penilaian: penilaianTwkTiu, pg: a.pgTwk },
    { subtes: "TIU", jumlah: a.jumlahTiu, penilaian: penilaianTwkTiu, pg: a.pgTiu },
    { subtes: "TKP", jumlah: a.jumlahTkp, penilaian: "Bobot 1–5, kosong 0", pg: a.pgTkp },
  ];
  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-8 md:px-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/tryout" />}>Tryout</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{d.paket.nama}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="type-h1">{d.paket.nama}</h1>
        <BadgePaket jenis={d.paket.jenis} />
      </div>
      <section className="mt-6">
        <h2 className="mb-3 type-h3">Aturan Tryout</h2>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full type-small">
            <thead>
              <tr className="border-b border-border bg-surface text-left">
                <th className="p-3 font-semibold">Subtes</th>
                <th className="p-3 font-semibold">Jumlah Soal</th>
                <th className="p-3 font-semibold">Penilaian</th>
                <th className="p-3 font-semibold">Passing Grade</th>
              </tr>
            </thead>
            <tbody>
              {baris.map((b) => (
                <tr key={b.subtes} className="border-b border-border">
                  <th scope="row" className="p-3 text-left font-semibold">{b.subtes}</th>
                  <td className="p-3 tabular-nums">{b.jumlah}</td>
                  <td className="p-3">{b.penilaian}</td>
                  <td className="p-3 tabular-nums">{b.pg}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="p-3 text-left font-semibold">Total durasi</th>
                <td className="p-3" colSpan={3}>
                  {a.durasiMenit} menit · {a.jumlahTwk + a.jumlahTiu + a.jumlahTkp} soal
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 type-caption text-text-muted">
          Dasar ketentuan: {a.dasarKetentuan}. Memenuhi passing grade jika setiap subtes mencapai ambang batasnya.
        </p>
      </section>
      <section className="mt-6">
        <h2 className="mb-3 type-h3">Tata Tertib</h2>
        <ul className="flex list-disc flex-col gap-1 pl-6">
          <li>Waktu berjalan terus walaupun Anda menutup halaman.</li>
          <li>Anda bisa berpindah soal dan subtes dengan bebas.</li>
          <li>Jawaban tersimpan otomatis setiap kali dipilih.</li>
        </ul>
      </section>
      {d.percobaanTerakhir ? (
        <section className="mt-6 rounded-md border border-border bg-surface p-4">
          <p className="type-small">
            Percobaan terakhir: ke-{d.percobaanTerakhir.percobaanKe}
            {d.percobaanTerakhir.ditutupAt ? `, ${formatTanggal(d.percobaanTerakhir.ditutupAt)}` : ""}, skor {d.percobaanTerakhir.skorTotal}
            {" · "}Skor terbaik: <strong>{d.skorTerbaik}</strong>
          </p>
          <Link href={`/hasil/${d.percobaanTerakhir.id}`} className="type-small text-primary">
            Lihat hasil terakhir
          </Link>
        </section>
      ) : null}
      <div className="mt-8">
        {d.terkunci ? (
          <PanelTerkunci pesan="Tryout ini tersedia di Paket Premium." />
        ) : d.belumVerifikasi ? (
          <BannerVerifikasi />
        ) : (
          <TombolMulai
            paketId={d.paket.id}
            lanjutkan={Boolean(d.berjalanDiPaketIni)}
            paketLain={d.berjalanDiPaketLain}
            pemeliharaan={d.pemeliharaan}
          />
        )}
      </div>
    </div>
  );
}
