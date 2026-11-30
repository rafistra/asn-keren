"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2Icon, DownloadIcon, Loader2Icon, PlusIcon } from "lucide-react";
import { AreaUnggah } from "@/components/admin/AreaUnggah";
import { unduhBase64 } from "@/components/admin/unduh";
import { AlertError } from "@/components/pola/AlertError";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { HasilBarisFormasi } from "@/lib/impor-formasi";
import { formatTanggalJam } from "@/lib/waktu";
import { aksiAktifkanPeriode, aksiBuatPeriode, aksiImporFormasi, aksiPeriksaFormasi, aksiTemplateFormasi, aksiUnduhErrorFormasi } from "@/server/frm/aksi";
import { Langkah } from "../soal/impor/AlurImpor";

type Periode = { id: string; nama: string; sumberUrl: string; aktif: boolean; jumlahBaris: number; imporAt: string | null };

export function KelolaFormasi({ periode }: { periode: Periode[] }) {
  const router = useRouter();
  const [form, setForm] = useState(false);
  const [target, setTarget] = useState<Periode | null>(null);
  return (
    <div className="flex flex-col gap-6">
      <Button className="w-fit" onClick={() => setForm(true)}>
        <PlusIcon className="size-4" aria-hidden /> Periode Baru
      </Button>
      {form ? (
        <FormPeriode
          onBatal={() => setForm(false)}
          onSelesai={(id) => {
            setForm(false);
            router.refresh();
            setTarget({ id, nama: "", sumberUrl: "", aktif: false, jumlahBaris: 0, imporAt: null });
          }}
        />
      ) : null}
      <div className="overflow-x-auto rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Jumlah Baris</TableHead>
              <TableHead>Diimpor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Aksi</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {periode.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-text-muted">
                  Belum ada periode. Buat periode baru untuk mulai mengimpor formasi.
                </TableCell>
              </TableRow>
            ) : (
              periode.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.nama}</TableCell>
                  <TableCell className="tabular-nums">{p.jumlahBaris.toLocaleString("id-ID")}</TableCell>
                  <TableCell>{p.imporAt ? formatTanggalJam(new Date(p.imporAt)) : "—"}</TableCell>
                  <TableCell>{p.aktif ? <Badge className="bg-success text-on-signal">Aktif</Badge> : "—"}</TableCell>
                  <TableCell className="flex flex-wrap justify-end gap-2">
                    {!p.aktif ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          const r = await aksiAktifkanPeriode(p.id);
                          if (r.ok) {
                            toast.success("Periode aktif diganti.");
                            router.refresh();
                          }
                        }}
                      >
                        Jadikan Aktif
                      </Button>
                    ) : null}
                    <Button variant="outline" size="sm" onClick={() => setTarget(p)}>
                      Impor Ulang
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {target ? <AlurImporFormasi key={target.id} periode={periode.find((p) => p.id === target.id) ?? target} onSelesai={() => router.refresh()} /> : null}
    </div>
  );
}

function FormPeriode({ onBatal, onSelesai }: { onBatal: () => void; onSelesai: (id: string) => void }) {
  const [nama, setNama] = useState("");
  const [url, setUrl] = useState("");
  const [galat, setGalat] = useState<{ field: string; pesan: string } | null>(null);
  return (
    <form
      className="flex max-w-xl flex-col gap-3 rounded-md border border-border p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await aksiBuatPeriode({ nama, sumberUrl: url });
        if (r.ok && "id" in r) {
          toast.success("Periode dibuat.");
          onSelesai(r.id);
        } else if (!r.ok) setGalat({ field: "field" in r ? String(r.field) : "", pesan: r.pesan });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="p-nama">Nama Periode</Label>
        <Input id="p-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="CPNS 2026" aria-invalid={galat?.field === "nama"} />
        {galat?.field === "nama" ? <p className="type-small text-danger">{galat.pesan}</p> : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="p-url">Tautan Sumber Resmi</Label>
        <Input id="p-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} aria-invalid={galat?.field === "sumberUrl"} />
        {galat?.field === "sumberUrl" ? <p className="type-small text-danger">{galat.pesan}</p> : null}
      </div>
      <div className="flex gap-2">
        <Button type="submit">Simpan Periode</Button>
        <Button type="button" variant="ghost" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </form>
  );
}

function AlurImporFormasi({ periode, onSelesai }: { periode: Periode; onSelesai: () => void }) {
  const [langkah, setLangkah] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [hasil, setHasil] = useState<HasilBarisFormasi[]>([]);
  const [galat, setGalat] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [hanyaError, setHanyaError] = useState(false);
  const [jumlah, setJumlah] = useState(0);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const valid = hasil.filter((h) => h.status === "Valid").length;

  const periksa = async (f: File) => {
    setFile(f);
    setGalat(null);
    setLangkah(0);
    setMemproses(true);
    const fd = new FormData();
    fd.append("file", f);
    const r = await aksiPeriksaFormasi(fd);
    setMemproses(false);
    if (!r.ok) return setGalat(r.pesan);
    setHasil(r.hasil);
    setLangkah(1);
  };
  const impor = async (ganti: boolean) => {
    if (!file) return;
    setMemproses(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("periodeId", periode.id);
    if (ganti) fd.append("ganti", "1");
    const r = await aksiImporFormasi(fd);
    setMemproses(false);
    if (!r.ok) {
      if ("perluKonfirmasi" in r && r.perluKonfirmasi) return setKonfirmasi(true);
      return setGalat(r.pesan);
    }
    if ("jumlah" in r) setJumlah(r.jumlah);
    setLangkah(2);
    onSelesai();
  };

  return (
    <section className="flex flex-col gap-4 rounded-md border border-border p-4 md:p-6">
      <h2 className="type-h3">Impor formasi{periode.nama ? `: ${periode.nama}` : ""}</h2>
      <Langkah aktif={langkah} />
      {galat ? <AlertError pesan={galat} onCobaLagi={file ? () => periksa(file) : undefined} /> : null}
      {langkah === 0 ? (
        <>
          <Button
            variant="outline"
            className="w-fit"
            onClick={async () => {
              const b = await aksiTemplateFormasi();
              if (b) unduhBase64(b, "template-impor-formasi.xlsx");
            }}
          >
            <DownloadIcon className="size-4" aria-hidden /> Unduh Template
          </Button>
          {memproses ? <p className="text-text-muted">Memeriksa file…</p> : null}
          <AreaUnggah onFile={periksa} disabled={memproses} keterangan="File .xlsx, maksimal 20 MB." />
        </>
      ) : null}
      {langkah === 1 ? (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <p className="type-h3">
              {valid} valid · {hasil.length - valid} error
            </p>
            <div className="flex items-center gap-2">
              <Switch id="f-hanya-error" checked={hanyaError} onCheckedChange={setHanyaError} />
              <Label htmlFor="f-hanya-error">Tampilkan hanya error</Label>
            </div>
            <Button
              variant="outline"
              disabled={valid === hasil.length}
              onClick={async () => {
                const b = await aksiUnduhErrorFormasi(hasil);
                if (b) unduhBase64(b, "baris-error-formasi.xlsx");
              }}
            >
              <DownloadIcon className="size-4" aria-hidden /> Unduh Baris Error
            </Button>
            <Button disabled={valid === 0 || memproses} onClick={() => impor(false)}>
              {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
              Impor {valid} Baris Valid
            </Button>
          </div>
          <div className="max-h-96 overflow-auto rounded-md border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Baris</TableHead>
                  <TableHead>Instansi</TableHead>
                  <TableHead>Jabatan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Alasan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hasil
                  .filter((h) => !hanyaError || h.status === "Error")
                  .slice(0, 500)
                  .map((h) => (
                    <TableRow key={h.baris}>
                      <TableCell>{h.baris}</TableCell>
                      <TableCell>{h.mentah.Instansi}</TableCell>
                      <TableCell>{h.mentah.Jabatan}</TableCell>
                      <TableCell>{h.status === "Valid" ? <Badge className="bg-success text-on-signal">Valid</Badge> : <Badge className="bg-danger text-on-signal">Error</Badge>}</TableCell>
                      <TableCell className="whitespace-normal text-danger">{h.alasan.join("; ")}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </>
      ) : null}
      {langkah === 2 ? (
        <p className="flex items-center gap-2 type-h3">
          <CheckCircle2Icon className="size-6 text-success" aria-hidden />
          {jumlah.toLocaleString("id-ID")} baris formasi berhasil diimpor.
        </p>
      ) : null}
      <DialogKonfirmasi
        open={konfirmasi}
        onOpenChange={setKonfirmasi}
        judul="Ganti data formasi periode ini?"
        penjelasan="Seluruh data formasi periode ini akan diganti dengan baris valid dari file yang baru."
        labelAksi="Ganti Data"
        onKonfirmasi={async () => {
          setKonfirmasi(false);
          await impor(true);
        }}
      />
    </section>
  );
}
