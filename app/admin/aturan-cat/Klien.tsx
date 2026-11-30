"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2Icon, PlusIcon } from "lucide-react";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { aksiAktifkanAturan, aksiBuatVersiAturan, aksiSimpanAturan } from "@/server/kon/aksi";
import { cn } from "@/lib/utils";

type A = {
  id: string; nama: string; dasarKetentuan: string; jumlahTwk: number; jumlahTiu: number; jumlahTkp: number;
  durasiMenit: number; nilaiBenar: number; nilaiSalah: number; pgTwk: number; pgTiu: number; pgTkp: number;
  aktif: boolean; jumlahPaket: number; createdAt: string;
};

export function KelolaAturan({ daftar, terpilihId }: { daftar: A[]; terpilihId: string | null }) {
  const router = useRouter();
  const [membuat, setMembuat] = useState(false);
  const t = daftar.find((x) => x.id === terpilihId) ?? null;
  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <aside className="w-full shrink-0 lg:w-80">
        <Button
          className="mb-3 w-full"
          disabled={membuat}
          onClick={async () => {
            setMembuat(true);
            const r = await aksiBuatVersiAturan();
            setMembuat(false);
            if (r.ok && "id" in r) {
              toast.success("Versi baru dibuat.");
              router.push(`/admin/aturan-cat?versi=${r.id}`);
            } else if (!r.ok) toast.error(r.pesan);
          }}
        >
          {membuat ? <Loader2Icon className="animate-spin" aria-hidden /> : <PlusIcon className="size-4" aria-hidden />}
          Buat Versi Baru
        </Button>
        <ul className="flex flex-col gap-2">
          {daftar.map((a) => (
            <li key={a.id}>
              <Link
                href={`/admin/aturan-cat?versi=${a.id}`}
                aria-current={a.id === terpilihId ? "page" : undefined}
                className={cn("flex min-h-11 flex-col rounded-md border px-3 py-2 no-underline", a.id === terpilihId ? "border-primary bg-primary/5" : "border-border hover:bg-muted")}
              >
                <span className="flex items-center gap-2 font-medium text-text">
                  {a.nama}
                  {a.aktif ? <Badge className="bg-success text-on-signal">Aktif</Badge> : null}
                </span>
                <span className="type-caption text-text-muted">Dipakai {a.jumlahPaket} paket</span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <div className="min-w-0 flex-1">{t ? <DetailAturan key={t.id} a={t} /> : <p className="text-text-muted">Belum ada versi.</p>}</div>
    </div>
  );
}

const SUBTES = [
  { s: "TWK", jumlah: "jumlahTwk", pg: "pgTwk" },
  { s: "TIU", jumlah: "jumlahTiu", pg: "pgTiu" },
  { s: "TKP", jumlah: "jumlahTkp", pg: "pgTkp" },
] as const;

function DetailAturan({ a }: { a: A }) {
  const router = useRouter();
  const [v, setV] = useState(a);
  const [aktifkan, setAktifkan] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const kunci = a.jumlahPaket > 0;
  const set = (k: keyof A, nilai: string) => setV((x) => ({ ...x, [k]: k === "nama" || k === "dasarKetentuan" ? nilai : nilai === "" ? ("" as unknown as number) : Number(nilai) }));
  const angka = (k: keyof A, label: string) => (
    <Input type="number" inputMode="numeric" aria-label={label} disabled={kunci} value={String(v[k])} onChange={(e) => set(k, e.target.value)} className="w-24" />
  );
  return (
    <div className="flex flex-col gap-6">
      {kunci ? <p className="rounded-md border border-border bg-surface p-3 text-text-muted">Dipakai {a.jumlahPaket} paket. Buat versi baru untuk mengubah.</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="nama">Nama Versi</Label>
          <Input id="nama" disabled={kunci} value={v.nama} onChange={(e) => set("nama", e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="dasar">Dasar Ketentuan</Label>
          <Input id="dasar" disabled={kunci} value={v.dasarKetentuan} onChange={(e) => set("dasarKetentuan", e.target.value)} />
        </div>
      </div>
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full type-small">
          <thead>
            <tr className="border-b border-border text-left text-text-muted">
              <th className="p-3 font-medium">Subtes</th>
              <th className="p-3 font-medium">Jumlah Soal</th>
              <th className="p-3 font-medium">Nilai Benar</th>
              <th className="p-3 font-medium">Nilai Salah</th>
              <th className="p-3 font-medium">Passing Grade</th>
            </tr>
          </thead>
          <tbody>
            {SUBTES.map((x) => (
              <tr key={x.s} className="border-b border-border last:border-0">
                <th scope="row" className="p-3 text-left font-semibold">{x.s}</th>
                <td className="p-3">{angka(x.jumlah, `Jumlah soal ${x.s}`)}</td>
                <td className="p-3">{x.s === "TKP" ? <span className="text-text-muted">Bobot 1–5</span> : angka("nilaiBenar", `Nilai benar ${x.s}`)}</td>
                <td className="p-3">{x.s === "TKP" ? <span className="text-text-muted">Kosong 0</span> : angka("nilaiSalah", `Nilai salah ${x.s}`)}</td>
                <td className="p-3">{angka(x.pg, `Passing grade ${x.s}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="durasi">Durasi Total (menit)</Label>
        <Input id="durasi" type="number" disabled={kunci} className="w-32" value={String(v.durasiMenit)} onChange={(e) => set("durasiMenit", e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-3">
        {!a.aktif ? (
          <Button variant="outline" onClick={() => setAktifkan(true)}>
            Jadikan Aktif
          </Button>
        ) : null}
        {!kunci ? (
          <Button
            disabled={menyimpan}
            onClick={async () => {
              setMenyimpan(true);
              const r = await aksiSimpanAturan(a.id, v);
              setMenyimpan(false);
              if (r.ok) {
                toast.success("Aturan CAT disimpan.");
                router.refresh();
              } else toast.error(r.pesan);
            }}
          >
            {menyimpan ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Simpan
          </Button>
        ) : null}
      </div>
      <DialogKonfirmasi
        open={aktifkan}
        onOpenChange={setAktifkan}
        destruktif={false}
        judul="Jadikan versi ini aktif?"
        penjelasan="Versi ini akan menjadi default untuk paket baru. Paket yang sudah ada tidak berubah."
        labelAksi="Jadikan Aktif"
        onKonfirmasi={async () => {
          const r = await aksiAktifkanAturan(a.id);
          setAktifkan(false);
          if (r.ok) {
            toast.success("Versi aktif diganti.");
            router.refresh();
          }
        }}
      />
    </div>
  );
}
