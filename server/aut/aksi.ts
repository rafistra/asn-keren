"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { setFlash } from "@/lib/flash";
import { PESAN } from "@/lib/pesan";
import { ambilSesi } from "@/lib/sesi";
import { skemaProfil } from "@/lib/validasi/aut";
import {
  daftarPerangkat,
  keluarkanPerangkat,
  layananBuatSandi,
  layananDaftar,
  layananKirimUlang,
  layananMasuk,
  layananMintaReset,
  layananSandiBaru,
  layananUbahSandi,
  type HasilAksi,
} from "./layanan";

export async function aksiDaftar(input: unknown): Promise<HasilAksi> {
  const r = await layananDaftar(input, await headers());
  if (!r.ok) return r;
  redirect("/verifikasi-email");
}

export async function aksiMasuk(input: unknown): Promise<HasilAksi> {
  const r = await layananMasuk(input, await headers());
  if (!r.ok) return r;
  redirect(r.tujuan);
}

export async function aksiKirimUlang(emailTanpaSesi?: string): Promise<HasilAksi> {
  const s = await ambilSesi();
  const email = s?.user.email ?? emailTanpaSesi;
  if (!email) return { ok: false, pesan: "Email wajib diisi." };
  if (s?.user.emailVerified) return { ok: true };
  return layananKirimUlang(email);
}

/** "Ganti email": keluar dari akun belum terverifikasi lalu ke /daftar. */
export async function aksiGantiEmail() {
  await auth.api.signOut({ headers: await headers() }).catch(() => {});
  redirect("/daftar");
}

export async function aksiMintaReset(email: string): Promise<HasilAksi> {
  return layananMintaReset(String(email ?? ""));
}

export async function aksiSandiBaru(input: unknown): Promise<HasilAksi> {
  const r = await layananSandiBaru(input);
  if (!r.ok) return r;
  await setFlash(PESAN.resetBerhasil);
  redirect("/masuk");
}

// ───────────── /akun ─────────────

export async function aksiSimpanProfil(input: unknown): Promise<HasilAksi> {
  const s = await ambilSesi();
  if (!s) return { ok: false, pesan: "Sesi berakhir. Silakan masuk lagi." };
  const p = skemaProfil.safeParse(input);
  if (!p.success) return { ok: false, pesan: p.error.issues[0].message, field: "nama" };
  await db.user.update({ where: { id: s.user.id }, data: { name: p.data.nama } });
  return { ok: true };
}

export async function aksiUbahSandi(input: unknown): Promise<HasilAksi> {
  const s = await ambilSesi();
  if (!s) return { ok: false, pesan: "Sesi berakhir. Silakan masuk lagi." };
  const r = await layananUbahSandi(input, await headers());
  return r.ok ? { ok: true } : r;
}

export async function aksiBuatSandi(input: unknown): Promise<HasilAksi> {
  const s = await ambilSesi();
  if (!s) return { ok: false, pesan: "Sesi berakhir. Silakan masuk lagi." };
  return layananBuatSandi(input, await headers(), s.user.id, s.session.id);
}

export async function aksiDaftarPerangkat() {
  const s = await ambilSesi();
  if (!s) return [];
  return daftarPerangkat(s.user.id, s.session.id);
}

export async function aksiKeluarkanPerangkat(sesiId: string): Promise<HasilAksi> {
  const s = await ambilSesi();
  if (!s) return { ok: false, pesan: "Sesi berakhir. Silakan masuk lagi." };
  return keluarkanPerangkat(s.user.id, s.session.id, String(sesiId));
}
