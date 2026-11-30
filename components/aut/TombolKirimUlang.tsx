"use client";

import { useEffect, useState } from "react";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { aksiKirimUlang } from "@/server/aut/aksi";

const JEDA_DETIK = 60;

/** FR-AUT-003: tombol "Kirim Ulang Email" dengan jeda 60 detik dan batas 5 kali per jam. */
export function TombolKirimUlang({ perluEmail = false, variant = "outline" }: { perluEmail?: boolean; variant?: "outline" | "default" }) {
  const [sisa, setSisa] = useState(0);
  const [memproses, setMemproses] = useState(false);
  const [pesan, setPesan] = useState<{ teks: string; galat: boolean } | null>(null);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (sisa <= 0) return;
    const t = setTimeout(() => setSisa((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [sisa]);

  const kirim = async () => {
    setMemproses(true);
    setPesan(null);
    const r = await aksiKirimUlang(perluEmail ? email : undefined);
    setMemproses(false);
    if (r.ok) {
      setSisa(JEDA_DETIK - 1);
      setPesan({ teks: "Email verifikasi telah dikirim ulang.", galat: false });
    } else setPesan({ teks: r.pesan, galat: true });
  };

  return (
    <div className="flex w-full flex-col items-stretch gap-3">
      {perluEmail ? (
        <div className="flex flex-col gap-2 text-left">
          <Label htmlFor="email-ulang">Email</Label>
          <Input id="email-ulang" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
      ) : null}
      <Button type="button" variant={variant} onClick={kirim} disabled={memproses || sisa > 0 || (perluEmail && !email)}>
        {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        {sisa > 0 ? `Kirim ulang dalam ${sisa} dtk` : "Kirim Ulang Email"}
      </Button>
      {pesan ? (
        <p role={pesan.galat ? "alert" : "status"} className={pesan.galat ? "type-small text-danger" : "type-small text-success"}>
          {pesan.teks}
        </p>
      ) : null}
    </div>
  );
}
