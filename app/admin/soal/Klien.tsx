"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FileQuestionIcon, SearchIcon } from "lucide-react";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KotakCentang as Checkbox } from "@/components/pola/KotakCentang";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounce } from "@/hooks/useDebounce";
import { useParamUrl } from "@/hooks/useParamUrl";
import { formatTanggalAngka } from "@/lib/waktu";
import { aksiStatusSoalMassal } from "@/server/kon/aksi";

export function BadgeStatus({ status }: { status: string }) {
  return status === "TAYANG" ? <Badge className="bg-success text-on-signal">Tayang</Badge> : <Badge variant="outline">Draf</Badge>;
}

export function FilterSoal({ topik }: { topik: { id: string; nama: string; subtes: string }[] }) {
  const { sp, set } = useParamUrl();
  const [q, setQ] = useState(sp.get("q") ?? "");
  useDebounce(q, 300, (v) => set({ q: v || null }));
  const subtes = sp.get("subtes") ?? "";
  return (
    <div className="mb-4 flex flex-col flex-wrap gap-3 md:flex-row md:items-center">
      <div className="relative min-w-60 flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
        <Input aria-label="Cari teks soal" placeholder="Cari teks soal" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Pilih aria-label="Subtes" className="md:w-32" value={subtes} onChange={(e) => set({ subtes: e.target.value, topik: null })}>
        <option value="">Semua subtes</option>
        <option value="TWK">TWK</option>
        <option value="TIU">TIU</option>
        <option value="TKP">TKP</option>
      </Pilih>
      <Pilih aria-label="Topik" className="md:w-52" value={sp.get("topik") ?? ""} onChange={(e) => set({ topik: e.target.value })}>
        <option value="">Semua topik</option>
        {topik
          .filter((t) => !subtes || t.subtes === subtes)
          .map((t) => (
            <option key={t.id} value={t.id}>
              {t.subtes} · {t.nama}
            </option>
          ))}
      </Pilih>
      <Pilih aria-label="Status" className="md:w-36" value={sp.get("status") ?? ""} onChange={(e) => set({ status: e.target.value })}>
        <option value="">Semua status</option>
        <option value="draf">Draf</option>
        <option value="tayang">Tayang</option>
      </Pilih>
      <div className="flex items-center gap-2">
        <Checkbox id="belum" checked={sp.get("belum") === "1"} onCheckedChange={(c) => set({ belum: c ? "1" : null })} />
        <Label htmlFor="belum" className="font-normal">
          Belum dipakai di paket
        </Label>
      </div>
    </div>
  );
}

type Baris = { id: number; cuplikan: string; subtes: string; topik: string; status: string; dipakai: number; diperbarui: string };

export function TabelSoal({ baris }: { baris: Baris[] }) {
  const router = useRouter();
  const [pilih, setPilih] = useState<Set<number>>(new Set());
  const [memproses, setMemproses] = useState(false);
  if (baris.length === 0) return <StateKosong ikon={FileQuestionIcon} judul="Soal tidak ditemukan" subjudul="Coba ubah filter atau tambah soal baru." />;
  const semua = baris.length > 0 && baris.every((b) => pilih.has(b.id));
  const ubah = async (status: "TAYANG" | "DRAF") => {
    setMemproses(true);
    const r = await aksiStatusSoalMassal([...pilih], status);
    setMemproses(false);
    if (r.ok && "diubah" in r) {
      toast.success(status === "TAYANG" ? `${r.diubah} soal ditayangkan.` : `${r.diubah} soal dijadikan Draf.`);
      if (r.dilewati) toast.info(`${r.dilewati} soal dilewati karena dipakai di paket yang sedang tayang.`);
      setPilih(new Set());
      router.refresh();
    }
  };
  return (
    <>
      {pilih.size > 0 ? (
        <div className="sticky top-14 z-10 mb-3 flex flex-wrap items-center gap-3 rounded-md border border-primary bg-surface p-3 lg:top-0">
          <span className="type-small font-medium">{pilih.size} soal dipilih</span>
          <Button size="sm" disabled={memproses} onClick={() => ubah("TAYANG")}>
            Tayangkan
          </Button>
          <Button size="sm" variant="outline" disabled={memproses} onClick={() => ubah("DRAF")}>
            Jadikan Draf
          </Button>
        </div>
      ) : null}
      <div className="overflow-x-auto rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox aria-label="Pilih semua" checked={semua} onCheckedChange={(c) => setPilih(c ? new Set(baris.map((b) => b.id)) : new Set())} />
              </TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Cuplikan Soal</TableHead>
              <TableHead>Subtes</TableHead>
              <TableHead>Topik</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Dipakai di</TableHead>
              <TableHead>Diperbarui</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {baris.map((b) => (
              <TableRow key={b.id} className="cursor-pointer" onClick={() => router.push(`/admin/soal/${b.id}`)}>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    aria-label={`Pilih soal #${b.id}`}
                    checked={pilih.has(b.id)}
                    onCheckedChange={(c) => {
                      const n = new Set(pilih);
                      if (c) n.add(b.id);
                      else n.delete(b.id);
                      setPilih(n);
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Link href={`/admin/soal/${b.id}`} onClick={(e) => e.stopPropagation()} className="font-medium text-primary">
                    #{b.id}
                  </Link>
                </TableCell>
                <TableCell className="max-w-md whitespace-normal">{b.cuplikan}</TableCell>
                <TableCell>{b.subtes}</TableCell>
                <TableCell>{b.topik}</TableCell>
                <TableCell>
                  <BadgeStatus status={b.status} />
                </TableCell>
                <TableCell>{b.dipakai} paket</TableCell>
                <TableCell>{formatTanggalAngka(new Date(b.diperbarui))}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
