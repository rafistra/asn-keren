"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/** Memperbarui query string tanpa reload (filter tersimpan di URL). */
export function useParamUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const set = useCallback(
    (ubah: Record<string, string | null | undefined>, opsi: { resetHalaman?: boolean } = { resetHalaman: true }) => {
      const p = new URLSearchParams(sp.toString());
      for (const [k, v] of Object.entries(ubah)) {
        if (v === null || v === undefined || v === "") p.delete(k);
        else p.set(k, v);
      }
      if (opsi.resetHalaman) p.delete("halaman");
      const q = p.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [router, pathname, sp],
  );
  return { sp, set };
}
