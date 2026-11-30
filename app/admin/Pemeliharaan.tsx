"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatJam, formatTanggal } from "@/lib/waktu";
import { aksiBatalkanPemeliharaan, aksiJadwalkanPemeliharaan } from "@/server/kon/aksi";

type J = { id: string; mulai: string; durasiMenit: number; keterangan: string };

/** Nilai input datetime-local diartikan sebagai jam WITA (UTC+8). */
function witaKeIso(nilai: string) {
  return new Date(`${nilai}:00+08:00`).toISOString();
}

/** FR-KON-009: kartu Pemeliharaan di /admin. */
export function KartuPemeliharaan({ jadwal }: { jadwal: J[] }) {
  const router = useRouter();
  const [mulai, setMulai] = useState("");
  const [durasi, setDurasi] = useState("60");
  const [keterangan, setKeterangan] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [beku, setBeku] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [batal, setBatal] = useState<J | null>(null);

  const kirim = async (paksa = false) => {
    setMemproses(true);
    setGalat(null);
    const r = await aksiJadwalkanPemeliharaan({ mulai: mulai ? witaKeIso(mulai) : "", durasiMenit: durasi, keterangan, paksa });
    setMemproses(false);
    if (r.ok) {
      setBeku(null);
      setMulai("");
      setKeterangan("");
      toast.success("Pemeliharaan dijadwalkan.");
      router.refresh();
    } else if ("masaBeku" in r && r.masaBeku) setBeku(r.pesan);
    else setGalat(r.pesan);
  };

  return (
    <section className="rounded-md border border-border p-4 md:p-6">
      <h2 className="mb-3 type-h3">Pemeliharaan</h2>
      {jadwal.length > 0 ? (
        <ul className="mb-4 flex flex-col gap-2">
          {jadwal.map((j) => {
            const m = new Date(j.mulai);
            const s = new Date(m.getTime() + j.durasiMenit * 60_000);
            return (
              <li key={j.id} className="flex flex-wrap items-center gap-2 rounded-md border border-info p-3 type-small">
                <span className="flex-1">
                  <strong>
                    {formatTanggal(m)}, {formatJam(m)}–{formatJam(s)} WITA
                  </strong>
                  <br />
                  {j.keterangan}
                </span>
                <Button variant="outline" size="sm" onClick={() => setBatal(j)}>
                  Batalkan
                </Button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mb-4 type-small text-text-muted">Tidak ada jadwal pemeliharaan.</p>
      )}
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          void kirim();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="pm-mulai">Mulai (WITA)</Label>
            <Input id="pm-mulai" type="datetime-local" value={mulai} onChange={(e) => setMulai(e.target.value)} required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="pm-durasi">Durasi (menit)</Label>
            <Input id="pm-durasi" type="number" min={15} max={120} value={durasi} onChange={(e) => setDurasi(e.target.value)} required />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pm-ket">Keterangan</Label>
          <Input id="pm-ket" maxLength={160} value={keterangan} onChange={(e) => setKeterangan(e.target.value)} required />
        </div>
        {galat ? <p className="type-small text-danger" role="alert">{galat}</p> : null}
        {beku ? (
          <div className="flex flex-col gap-2 rounded-md bg-warning p-3 type-small text-on-signal" role="alert">
            {beku}
            <Button type="button" variant="outline" size="sm" className="w-fit border-on-signal bg-transparent text-on-signal hover:bg-on-signal/10 hover:text-on-signal" onClick={() => kirim(true)}>
              Tetap Jadwalkan
            </Button>
          </div>
        ) : null}
        <Button type="submit" className="w-fit" disabled={memproses || !mulai || !keterangan}>
          {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
          Jadwalkan
        </Button>
      </form>
      <DialogKonfirmasi
        open={batal !== null}
        onOpenChange={(o) => !o && setBatal(null)}
        judul="Batalkan jadwal pemeliharaan ini?"
        penjelasan="Banner pemeliharaan langsung hilang dari halaman peserta."
        labelAksi="Batalkan Jadwal"
        labelBatal="Kembali"
        onKonfirmasi={async () => {
          if (batal) await aksiBatalkanPemeliharaan(batal.id);
          setBatal(null);
          toast.success("Jadwal pemeliharaan dibatalkan.");
          router.refresh();
        }}
      />
    </section>
  );
}
