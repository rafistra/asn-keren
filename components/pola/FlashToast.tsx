"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { toast } from "sonner";

/** Membaca cookie flash dari server lalu menampilkan toast sekali. */
export function FlashToast() {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    const m = document.cookie.match(/(?:^|; )flash=([^;]+)/);
    if (!m) return;
    document.cookie = "flash=; Max-Age=0; path=/";
    try {
      const { pesan, jenis } = JSON.parse(decodeURIComponent(decodeURIComponent(m[1])));
      if (jenis === "info") toast.info(pesan);
      else toast.success(pesan);
    } catch {}
  }, [pathname, search]);
  return null;
}
