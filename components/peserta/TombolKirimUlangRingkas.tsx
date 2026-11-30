"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { aksiKirimUlang } from "@/server/aut/aksi";

export function TombolKirimUlangRingkas() {
  const [sisa, setSisa] = useState(0);
  useEffect(() => {
    if (sisa <= 0) return;
    const t = setTimeout(() => setSisa((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [sisa]);
  return (
    <button
      type="button"
      disabled={sisa > 0}
      onClick={async () => {
        const r = await aksiKirimUlang();
        if (r.ok) {
          setSisa(59);
          toast.success("Email verifikasi telah dikirim ulang.");
        } else toast.error(r.pesan);
      }}
      className="inline-flex min-h-11 items-center rounded-md border border-on-signal px-3 type-small font-semibold disabled:opacity-70"
    >
      {sisa > 0 ? `Kirim ulang dalam ${sisa} dtk` : "Kirim Ulang Email"}
    </button>
  );
}
