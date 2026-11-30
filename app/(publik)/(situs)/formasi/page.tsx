import type { Metadata } from "next";
import Link from "next/link";
import { SearchXIcon, ClipboardListIcon, SlidersHorizontalIcon } from "lucide-react";
import { JENJANG } from "@/lib/impor-formasi";
import { cariFormasi, opsiFilterFormasi } from "@/server/frm/layanan";
import { Banner } from "@/components/pola/Alert";
import { halamanDari, Paginasi } from "@/components/pola/Paginasi";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Cek Formasi CPNS",
  description: "Cari formasi CPNS sesuai jurusan, jenjang, instansi, dan lokasi dari data pengumuman resmi.",
};

type Cari = { q?: string; jenjang?: string; instansi?: string; provinsi?: string; jenis?: string; halaman?: string };

export default async function HalamanFormasi({ searchParams }: { searchParams: Promise<Cari> }) {
  const q = await searchParams;
  const halaman = halamanDari(q.halaman);
  const [hasil, opsi] = await Promise.all([cariFormasi({ ...q, halaman }), opsiFilterFormasi()]);
  const fmt = (n: number) => n.toLocaleString("id-ID");
  const filter = (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[
        { nama: "jenjang", label: "Jenjang", isi: JENJANG as readonly string[] },
        { nama: "instansi", label: "Instansi", isi: opsi.instansi },
        { nama: "provinsi", label: "Lokasi (provinsi)", isi: opsi.provinsi },
        { nama: "jenis", label: "Jenis Formasi", isi: opsi.jenis },
      ].map((f) => (
        <div key={f.nama} className="flex flex-col gap-1">
          <Label htmlFor={`f-${f.nama}`}>{f.label}</Label>
          <Pilih id={`f-${f.nama}`} name={f.nama} defaultValue={q[f.nama as keyof Cari] ?? ""}>
            <option value="">Semua</option>
            {f.isi.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </Pilih>
        </div>
      ))}
    </div>
  );
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-1">
        <h1 className="type-h1">Cek Formasi CPNS</h1>
        {hasil.periode ? <p className="text-text-muted">Periode: {hasil.periode.nama}</p> : null}
      </header>
      {!hasil.periode ? (
        <StateKosong
          ikon={ClipboardListIcon}
          judul="Data formasi belum tersedia"
          subjudul="Formasi akan ditampilkan setelah pengumuman resmi seleksi."
          aksi={
            <Link href="/info" className={buttonVariants()}>
              Lihat Info Rekrutmen
            </Link>
          }
        />
      ) : (
        <>
          <form method="get" action="/formasi" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 md:p-6">
            <div className="flex flex-col gap-1">
              <Label htmlFor="q">Jurusan / Kualifikasi Pendidikan</Label>
              <Input id="q" name="q" defaultValue={q.q ?? ""} placeholder="mis. Ilmu Hukum" />
            </div>
            <details className="group md:hidden">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md border border-input px-4 type-small font-medium">
                <SlidersHorizontalIcon className="size-4" aria-hidden /> Filter
              </summary>
              <div className="mt-3">{filter}</div>
            </details>
            <div className="hidden md:block">{filter}</div>
            <Button type="submit" size="lg" className="w-full md:w-fit">
              Cari Formasi
            </Button>
          </form>
          <Banner jenis="info">
            Data disalin dari pengumuman resmi dan bisa berbeda. Pastikan kembali di{" "}
            <a href="https://sscasn.bkn.go.id" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              SSCASN BKN
            </a>
            .
          </Banner>
          {hasil.total === 0 ? (
            <StateKosong ikon={SearchXIcon} judul="Formasi tidak ditemukan" subjudul="Coba kata kunci jurusan lain atau kurangi filter." />
          ) : (
            <>
              <p className="type-small font-medium" aria-live="polite">
                {fmt(hasil.total)} formasi ditemukan · Periode: {hasil.periode.nama}
              </p>
              <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
                <table className="w-full type-small">
                  <thead>
                    <tr className="border-b border-border bg-surface text-left">
                      {["Instansi", "Jabatan", "Kualifikasi Pendidikan", "Lokasi", "Jenis Formasi", "Jumlah Kebutuhan"].map((h) => (
                        <th key={h} className="p-3 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {hasil.baris.map((f) => (
                      <tr key={f.id} className="border-b border-border align-top">
                        <td className="p-3">{f.instansi}</td>
                        <td className="p-3">{f.jabatan}</td>
                        <td className="p-3">{f.kualifikasi}</td>
                        <td className="p-3">
                          {f.lokasi}
                          <span className="block text-text-muted">{f.provinsi}</span>
                        </td>
                        <td className="p-3">{f.jenisFormasi}</td>
                        <td className="p-3 tabular-nums">{fmt(f.jumlah)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="flex flex-col gap-3 md:hidden">
                {hasil.baris.map((f) => (
                  <li key={f.id} className="flex flex-col gap-1 rounded-lg border border-border p-4">
                    <span className="font-semibold">{f.jabatan}</span>
                    <span className="type-small">{f.instansi}</span>
                    <span className="type-small text-text-muted">
                      {f.lokasi}, {f.provinsi}
                    </span>
                    <span className="type-small font-medium">Jumlah: {fmt(f.jumlah)}</span>
                  </li>
                ))}
              </ul>
              <Paginasi halaman={halaman} total={hasil.total} dasar="/formasi" params={{ q: q.q, jenjang: q.jenjang, instansi: q.instansi, provinsi: q.provinsi, jenis: q.jenis }} />
            </>
          )}
        </>
      )}
    </div>
  );
}
