"use client";

import { Button } from "@/components/ui/button";
import { Banner } from "./Alert";

/** §2.4 state error: alert --color-danger dengan tombol "Coba Lagi" yang mengulang permintaan terakhir. */
export function AlertError({ pesan, onCobaLagi, className }: { pesan: string; onCobaLagi?: () => void; className?: string }) {
  return (
    <Banner
      jenis="danger"
      className={className}
      aksi={
        onCobaLagi ? (
          <Button type="button" variant="outline" size="sm" className="border-on-signal bg-transparent text-on-signal hover:bg-on-signal/10 hover:text-on-signal" onClick={onCobaLagi}>
            Coba Lagi
          </Button>
        ) : null
      }
    >
      {pesan}
    </Banner>
  );
}
