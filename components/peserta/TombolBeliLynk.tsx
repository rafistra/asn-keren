"use client";

import { useState } from "react";
import { ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** FR-PKT-002: dialog pengingat nomor transaksi sebelum membuka Lynk.id di tab baru. */
export function TombolBeliLynk({ url, label = "Beli di Lynk.id", variant = "default", className }: { url: string; label?: string; variant?: "default" | "outline" | "link"; className?: string }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <Button size="lg" variant={variant} className={className} onClick={() => setBuka(true)}>
        {label}
      </Button>
      <Dialog open={buka} onOpenChange={setBuka}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simpan nomor transaksi Anda</DialogTitle>
            <DialogDescription>
              Setelah membayar, Anda akan menerima email dari Lynk.id. Salin nomor transaksinya, lalu klaim di halaman ini.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
            <Button
              onClick={() => {
                window.open(url, "_blank", "noopener,noreferrer");
                setBuka(false);
              }}
            >
              Lanjut ke Lynk.id <ExternalLinkIcon aria-hidden />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
