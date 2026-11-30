"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import { AlertError } from "@/components/pola/AlertError";
import { Button } from "@/components/ui/button";
import { KotakCentang as Checkbox } from "@/components/pola/KotakCentang";
import { Label } from "@/components/ui/label";
import { aksiMulaiTryout } from "@/server/try/aksi";

export function TombolMulai({
  paketId,
  lanjutkan,
  paketLain,
  pemeliharaan,
}: {
  paketId: string;
  lanjutkan: boolean;
  paketLain: { paketId: string; nama: string } | null;
  pemeliharaan: string | null;
}) {
  const [baca, setBaca] = useState(lanjutkan);
  const [memproses, setMemproses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const terhalang = Boolean(paketLain) || (!lanjutkan && Boolean(pemeliharaan));
  const mulai = async () => {
    setMemproses(true);
    setGalat(null);
    const r = await aksiMulaiTryout(paketId);
    if (r && !r.ok) {
      setGalat(r.pesan);
      setMemproses(false);
    }
  };
  return (
    <div className="flex flex-col gap-4">
      {galat ? <AlertError pesan={galat} onCobaLagi={mulai} /> : null}
      {!lanjutkan ? (
        <div className="flex items-center gap-3">
          <Checkbox id="baca" checked={baca} onCheckedChange={(c) => setBaca(c === true)} />
          <Label htmlFor="baca" className="font-normal">
            Saya sudah membaca petunjuk
          </Label>
        </div>
      ) : null}
      <Button size="lg" className="w-full sm:w-fit" disabled={!baca || terhalang || memproses} onClick={mulai}>
        {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        {lanjutkan ? "Lanjutkan Tryout" : "Mulai Tryout"}
      </Button>
      {paketLain ? (
        <p className="type-small text-text-muted">
          Selesaikan dulu tryout yang sedang berjalan.{" "}
          <Link href={`/tryout/${paketLain.paketId}/ujian`} className="font-medium text-primary">
            Buka {paketLain.nama}
          </Link>
        </p>
      ) : !lanjutkan && pemeliharaan ? (
        <p className="type-small text-text-muted">{pemeliharaan}</p>
      ) : null}
    </div>
  );
}
