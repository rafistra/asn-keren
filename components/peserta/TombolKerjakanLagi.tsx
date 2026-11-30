"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { aksiMulaiTryout } from "@/server/try/aksi";

/** FR-TRY-007: "Kerjakan Lagi" membuat sesi baru untuk paket yang sama. */
export function TombolKerjakanLagi({ paketId, variant = "outline" }: { paketId: string; variant?: "outline" | "default" }) {
  const [memproses, setMemproses] = useState(false);
  return (
    <Button
      size="lg"
      variant={variant}
      disabled={memproses}
      onClick={async () => {
        setMemproses(true);
        const r = await aksiMulaiTryout(paketId);
        if (r && !r.ok) {
          setMemproses(false);
          toast.error(r.pesan);
        }
      }}
    >
      {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
      Kerjakan Lagi
    </Button>
  );
}
