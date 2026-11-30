"use client";

import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * §2.4 konfirmasi: judul berupa pertanyaan, penjelasan akibat, "Batal",
 * dan tombol aksi spesifik (berlatar --color-danger bila destruktif).
 */
export function DialogKonfirmasi({
  open,
  onOpenChange,
  judul,
  penjelasan,
  labelAksi,
  onKonfirmasi,
  destruktif = true,
  labelBatal = "Batal",
  konfirmasiTeks,
  labelKonfirmasiTeks,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  judul: string;
  penjelasan?: React.ReactNode;
  labelAksi: string;
  onKonfirmasi: () => Promise<void> | void;
  destruktif?: boolean;
  labelBatal?: string;
  /** Jika diisi, tombol aksi aktif hanya saat isian sama persis (FR-AUT-013). */
  konfirmasiTeks?: string;
  labelKonfirmasiTeks?: string;
  children?: React.ReactNode;
}) {
  const [memproses, setMemproses] = useState(false);
  const [isian, setIsian] = useState("");
  const cocok = konfirmasiTeks === undefined || isian.trim() === konfirmasiTeks;
  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        if (!o) setIsian("");
        onOpenChange(o);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{judul}</AlertDialogTitle>
          {penjelasan ? <AlertDialogDescription>{penjelasan}</AlertDialogDescription> : null}
        </AlertDialogHeader>
        {children}
        {konfirmasiTeks !== undefined ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="konfirmasi-teks">{labelKonfirmasiTeks}</Label>
            <Input id="konfirmasi-teks" value={isian} onChange={(e) => setIsian(e.target.value)} autoComplete="off" />
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={memproses}>{labelBatal}</AlertDialogCancel>
          <Button
            type="button"
            variant={destruktif ? "destructive" : "default"}
            disabled={memproses || !cocok}
            onClick={async () => {
              setMemproses(true);
              try {
                await onKonfirmasi();
              } finally {
                setMemproses(false);
              }
            }}
          >
            {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            {labelAksi}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
