"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { setFlash } from "@/lib/flash";
import { sesiAdmin, sesiPeserta } from "@/lib/sesi";
import { batalkanKlaim, klaimManual, klaimTransaksi, simpanPengaturan } from "./layanan";

/** FR-PKT-004: klaim nomor transaksi oleh peserta. */
export async function aksiKlaim(nomor: string) {
  const s = await sesiPeserta();
  if (!s) redirect("/masuk?next=/paket/klaim");
  const p = z.string().trim().min(1).max(100).safeParse(nomor);
  if (!p.success) return { ok: false as const, pesan: "Nomor transaksi wajib diisi." };
  const r = await klaimTransaksi(s.user.id, p.data);
  if (!r.ok) return r;
  await setFlash(r.pesan);
  redirect("/dasbor");
}

const TOLAK = { ok: false as const, pesan: "Tidak berhak." };

export async function aksiKlaimManual(transaksiId: string, email: string) {
  const s = await sesiAdmin();
  if (!s) return TOLAK;
  const r = await klaimManual(s.user.id, String(transaksiId), String(email ?? ""));
  revalidatePath("/admin/transaksi");
  return r.ok ? { ok: true as const } : { ok: false as const, pesan: r.pesan };
}

export async function aksiBatalkanKlaim(transaksiId: string) {
  const s = await sesiAdmin();
  if (!s) return TOLAK;
  const r = await batalkanKlaim(s.user.id, String(transaksiId));
  revalidatePath("/admin/transaksi");
  return r;
}

export async function aksiSimpanPengaturan(input: unknown) {
  const s = await sesiAdmin();
  if (!s) return TOLAK;
  const r = await simpanPengaturan(s.user.id, input);
  revalidatePath("/paket");
  revalidatePath("/admin/transaksi");
  return r;
}
