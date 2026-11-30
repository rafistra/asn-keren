"use client";

import { useEffect, useRef } from "react";

/** Memanggil fn setelah nilai berhenti berubah selama `ms` (FR-AUT-010: 300 ms). */
export function useDebounce<T>(nilai: T, ms: number, fn: (v: T) => void) {
  const awal = useRef(true);
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  useEffect(() => {
    if (awal.current) {
      awal.current = false;
      return;
    }
    const t = setTimeout(() => fnRef.current(nilai), ms);
    return () => clearTimeout(t);
  }, [nilai, ms]);
}
