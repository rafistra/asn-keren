"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2Icon, DownloadIcon, Loader2Icon } from "lucide-react";
import { AreaUnggah } from "@/components/admin/AreaUnggah";
import { unduhBase64 } from "@/components/admin/unduh";
import { AlertError } from "@/components/pola/AlertError";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { HasilBaris } from "@/lib/impor-soal";
import { aksiImporSoal, aksiPeriksaImpor, aksiTemplateSoal, aksiUnduhBarisError } from "@/server/kon/aksi";
import { cn } from "@/lib/utils";

const LANGKAH = ["Unggah", "Periksa", "Selesai"] as const;

export function Langkah({ aktif }: { aktif: number }) {
  return (
    <ol className="mb-6 flex flex-wrap gap-4">
      {LANGKAH.map((l, i) => (
        <li key={l} className={cn("flex items-center gap-2 type-small font-medium", i === aktif ? "text-primary" : "text-text-muted")} aria-current={i === aktif ? "step" : undefined}>
          <span className={cn("inline-flex size-7 items-center justify-center rounded-full border", i === aktif ? "border-primary bg-primary text-on-primary" : i < aktif ? "border-success bg-success text-on-signal" : "border-text-muted")}>
            {i + 1}
          </span>
          {l}
        </li>
      ))}
    </ol>
  );
}

export function AlurImpor() {
  const [langkah, setLangkah] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [hasil, setHasil] = useState<HasilBaris[]>([]);
  const [galat, setGalat] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [hanyaError, setHanyaError] = useState(false);
  const [jumlah, setJumlah] = useState(0);

  const valid = hasil.filter((h) => h.status === "Valid").length;
  const error = hasil.length - valid;

  const periksa = async (f: File) => {
    setFile(f);
    setGalat(null);
    setLangkah(0);
    setMemproses(true);
    const fd = new FormData();
    fd.append("file", f);
    const r = await aksiPeriksaImpor(fd);
    setMemproses(false);
    if (!r.ok) {
      setGalat(r.pesan);
      return;
    }
    setHasil(r.hasil);
    setLangkah(1);
  };

  const impor = async () => {
    if (!file) return;
    setMemproses(true);
    const fd = new FormData();
    fd.append("file", file);
    const r = await aksiImporSoal(fd);
    setMemproses(false);
    if (!r.ok) {
      setGalat(r.pesan);
      return;
    }
    if ("jumlah" in r) setJumlah(r.jumlah);
    setLangkah(2);
  };

  return (
    <div className="flex flex-col gap-6">
      <Langkah aktif={langkah} />
      {galat ? <AlertError pesan={galat} onCobaLagi={file ? () => periksa(file) : undefined} /> : null}
      {langkah === 0 ? (
        <div className="flex flex-col gap-4">
          <Button
            variant="outline"
            className="w-fit"
            onClick={async () => {
              const b = await aksiTemplateSoal();
              if (b) unduhBase64(b, "template-impor-soal.xlsx");
            }}
          >
            <DownloadIcon className="size-4" aria-hidden /> Unduh Template
          </Button>
          {memproses ? (
            <p className="flex items-center gap-2 text-text-muted">
              <Loader2Icon className="size-4 animate-spin" aria-hidden /> Memeriksa file…
            </p>
          ) : null}
          <AreaUnggah onFile={periksa} disabled={memproses} keterangan="File .xlsx, maksimal 5 MB dan 500 baris. Gambar soal ditambahkan lewat Editor Soal." />
        </div>
      ) : null}
      {langkah === 1 ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="type-h3">
              {valid} valid · {error} error
            </p>
            <span className="text-text-muted">{file?.name}</span>
            <Button variant="ghost" onClick={() => setLangkah(0)}>
              Ganti File
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch id="hanya-error" checked={hanyaError} onCheckedChange={setHanyaError} />
              <Label htmlFor="hanya-error">Tampilkan hanya error</Label>
            </div>
            <Button
              variant="outline"
              disabled={error === 0}
              onClick={async () => {
                const b = await aksiUnduhBarisError(hasil);
                if (b) unduhBase64(b, "baris-error.xlsx");
              }}
            >
              <DownloadIcon className="size-4" aria-hidden /> Unduh Baris Error
            </Button>
            <Button disabled={valid === 0 || memproses} onClick={impor}>
              {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
              Impor {valid} Soal Valid
            </Button>
          </div>
          <div className="overflow-x-auto rounded-md border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Baris</TableHead>
                  <TableHead>Subtes</TableHead>
                  <TableHead>Topik</TableHead>
                  <TableHead>Cuplikan Soal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Alasan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hasil
                  .filter((h) => !hanyaError || h.status === "Error")
                  .map((h) => (
                    <TableRow key={h.baris}>
                      <TableCell>{h.baris}</TableCell>
                      <TableCell>{h.mentah.Subtes}</TableCell>
                      <TableCell>{h.mentah.Topik}</TableCell>
                      <TableCell className="max-w-xs truncate">{h.mentah.Soal.slice(0, 80)}</TableCell>
                      <TableCell>{h.status === "Valid" ? <Badge className="bg-success text-on-signal">Valid</Badge> : <Badge className="bg-danger text-on-signal">Error</Badge>}</TableCell>
                      <TableCell className="whitespace-normal text-danger">{h.alasan.join("; ")}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : null}
      {langkah === 2 ? (
        <div className="flex flex-col items-start gap-4">
          <p className="flex items-center gap-2 type-h3">
            <CheckCircle2Icon className="size-6 text-success" aria-hidden />
            {jumlah} soal berhasil diimpor sebagai Draf.
          </p>
          <Link href="/admin/soal?status=draf" className={buttonVariants()}>
            Tinjau di Bank Soal
          </Link>
        </div>
      ) : null}
    </div>
  );
}
