"use client";

import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { aksiKlaim } from "@/server/pkt/aksi";

const PESAN_KUNCI = "Terlalu banyak percobaan. Coba lagi dalam 1 jam.";

export function FormKlaim({ terkunciAwal }: { terkunciAwal: boolean }) {
  const [nomor, setNomor] = useState("");
  const [galat, setGalat] = useState<string | null>(terkunciAwal ? PESAN_KUNCI : null);
  const [terkunci, setTerkunci] = useState(terkunciAwal);
  const [memproses, setMemproses] = useState(false);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setMemproses(true);
        setGalat(null);
        const r = await aksiKlaim(nomor);
        setMemproses(false);
        if (r && !r.ok) {
          setGalat(r.pesan);
          if ("terkunci" in r && r.terkunci) setTerkunci(true);
        }
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="nomor">Nomor Transaksi</Label>
        <Input
          id="nomor"
          value={nomor}
          onChange={(e) => setNomor(e.target.value)}
          placeholder="Tempel nomor transaksi di sini"
          autoComplete="off"
          spellCheck={false}
          className="h-12 type-code"
          aria-invalid={!!galat}
          aria-describedby="nomor-bantuan nomor-galat"
        />
        <span id="nomor-bantuan" className="type-small text-text-muted">
          Satu nomor transaksi hanya bisa diklaim satu kali.
        </span>
        {galat ? (
          <p id="nomor-galat" role="alert" className="type-small font-medium text-danger">
            {galat}
          </p>
        ) : null}
      </div>
      <Button type="submit" size="lg" disabled={!nomor.trim() || memproses || terkunci}>
        {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        Klaim Paket
      </Button>
    </form>
  );
}
