import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/sesi";
import { PESAN } from "@/lib/pesan";
import { nextAman } from "@/lib/validasi/aut";
import { FormMasuk } from "./FormMasuk";

export const metadata: Metadata = { title: "Masuk" };

type Cari = { next?: string; alasan?: string; galat?: string; error?: string };

export default async function HalamanMasuk({ searchParams }: { searchParams: Promise<Cari> }) {
  const q = await searchParams;
  const s = await ambilSesi();
  // FR-AUT-012: pengguna yang sudah masuk diarahkan ke dasbornya.
  if (s) redirect(s.user.role === "ADMIN" ? "/admin" : "/dasbor");

  let info: string | undefined;
  let galat: string | undefined;
  if (q.alasan === "perangkat-lain") info = PESAN.keluarPerangkatLain;
  if (q.galat === "google") {
    if (q.error === "access_denied") info = PESAN.googleBatal;
    else if (q.error === "AKUN_NONAKTIF" || q.error?.includes("nonaktif")) galat = PESAN.akunNonaktif();
    else galat = PESAN.googleGagal;
  }
  return <FormMasuk next={nextAman(q.next) ?? undefined} info={info} galatGoogle={galat} />;
}
