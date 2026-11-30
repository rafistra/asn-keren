"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { Pilih } from "@/components/pola/Pilih";
import { Button } from "@/components/ui/button";
import { aksiTandaiSelesai } from "@/server/mdl/aksi";

/** FR-MDL-003: "Tandai Selesai" ↔ "Selesai ✓", diperbarui tanpa reload. */
export function TombolSelesai({ babId, awal }: { babId: string; awal: boolean }) {
  const [selesai, setSelesai] = useState(awal);
  const [memproses, setMemproses] = useState(false);
  const router = useRouter();
  return (
    <Button
      size="lg"
      variant={selesai ? "outline" : "default"}
      className={selesai ? "w-fit border-success text-success hover:text-success" : "w-fit"}
      aria-pressed={selesai}
      disabled={memproses}
      onClick={async () => {
        setMemproses(true);
        const r = await aksiTandaiSelesai(babId, !selesai);
        setMemproses(false);
        if (r.ok) {
          setSelesai(r.selesai);
          router.refresh();
        } else toast.error(r.pesan);
      }}
    >
      {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
      {selesai ? "Selesai ✓" : "Tandai Selesai"}
    </Button>
  );
}

/** Daftar isi sebagai dropdown di mobile (FR-MDL-002). */
export function DaftarIsiMobile({ daftar }: { daftar: { slug: string; judul: string; aktif: boolean }[] }) {
  const router = useRouter();
  return (
    <div className="lg:hidden">
      <Pilih aria-label="Daftar isi" value={daftar.find((d) => d.aktif)?.slug} onChange={(e) => router.push(`/belajar/${e.target.value}`)}>
        {daftar.map((d) => (
          <option key={d.slug} value={d.slug}>
            {d.judul}
          </option>
        ))}
      </Pilih>
    </div>
  );
}
