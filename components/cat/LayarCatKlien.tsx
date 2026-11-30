"use client";

import dynamic from "next/dynamic";
import type { DataSesiCat } from "./LayarCat";

// Layar CAT hanya dirender di klien karena memulihkan cadangan jawaban dari localStorage.
const LayarCat = dynamic(() => import("./LayarCat").then((m) => m.LayarCat), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center p-10 text-text-muted" aria-busy="true">
      Memuat soal…
    </div>
  ),
});

export function LayarCatKlien(p: { data: DataSesiCat; paketId: string }) {
  return <LayarCat {...p} />;
}
