import { cache } from "react";
import { headers, cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth, hashToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { peranDari } from "@/lib/akses";

const NAMA_COOKIE = ["__Secure-better-auth.session_token", "better-auth.session_token"];

async function tokenDariCookie(): Promise<string | null> {
  const c = await cookies();
  for (const n of NAMA_COOKIE) {
    const v = c.get(n)?.value;
    if (v) return decodeURIComponent(v).split(".")[0];
  }
  return null;
}

/** Sesi pengguna saat ini (sekali per request). Memperbarui lastActiveAt paling sering tiap menit. */
export const ambilSesi = cache(async () => {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const last = (s.session as { lastActiveAt?: Date | string | null }).lastActiveAt;
  if (!last || Date.now() - new Date(last).getTime() > 60_000) {
    await db.session.update({ where: { id: s.session.id }, data: { lastActiveAt: new Date() } }).catch(() => {});
  }
  const user = await db.user.findUnique({ where: { id: s.user.id } });
  if (!user || user.status === "NONAKTIF") return null;
  return { session: s.session, user, peran: peranDari(user) };
});

export type SesiAktif = NonNullable<Awaited<ReturnType<typeof ambilSesi>>>;

/** Alasan sesi hilang, untuk pesan di /masuk (FR-AUT-006). */
export async function alasanSesiHilang(): Promise<string | null> {
  const token = await tokenDariCookie();
  if (!token) return null;
  const r = await db.sesiBerakhir.findUnique({ where: { tokenHash: hashToken(token) } });
  return r?.alasan ?? null;
}

function urlMasuk(next: string, alasan: string | null) {
  const p = new URLSearchParams({ next });
  if (alasan) p.set("alasan", alasan);
  return `/masuk?${p.toString()}`;
}

/** Route GRT/PRM (FR-AUT-012). Pengunjung → /masuk?next=. Admin → /admin. */
export async function wajibPeserta(next: string): Promise<SesiAktif> {
  const s = await ambilSesi();
  if (!s) redirect(urlMasuk(next, await alasanSesiHilang()));
  if (s.user.role === "ADMIN") redirect("/admin");
  return s;
}

/** Route /admin (FR-AUT-012): selain Admin mendapat 404. */
export async function wajibAdmin(): Promise<SesiAktif> {
  const s = await ambilSesi();
  if (!s || s.user.role !== "ADMIN") notFound();
  return s;
}

/** Untuk Server Action: tanpa redirect, kembalikan null bila tidak berhak. */
export async function sesiPeserta(): Promise<SesiAktif | null> {
  const s = await ambilSesi();
  if (!s || s.user.role !== "PESERTA") return null;
  return s;
}

export async function sesiAdmin(): Promise<SesiAktif | null> {
  const s = await ambilSesi();
  if (!s || s.user.role !== "ADMIN") return null;
  return s;
}
