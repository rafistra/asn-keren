import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/sesi";
import { PESAN } from "@/lib/pesan";
import { nextAman } from "@/lib/validasi/aut";
import { FormDaftar } from "./FormDaftar";

export const metadata: Metadata = { title: "Daftar" };

export default async function HalamanDaftar({ searchParams }: { searchParams: Promise<{ next?: string; galat?: string; error?: string }> }) {
  const q = await searchParams;
  const s = await ambilSesi();
  if (s) redirect(s.user.role === "ADMIN" ? "/admin" : "/dasbor");
  const galatGoogle = q.galat === "google" ? (q.error === "access_denied" ? undefined : PESAN.googleGagal) : undefined;
  const info = q.galat === "google" && q.error === "access_denied" ? PESAN.googleBatal : undefined;
  return <FormDaftar next={nextAman(q.next) ?? undefined} galatGoogle={galatGoogle} info={info} />;
}
