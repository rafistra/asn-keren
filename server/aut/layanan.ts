// Logika autentikasi yang dipakai Server Action dan test. Tanpa "use server" agar bisa diuji langsung.
import { isAPIError } from "better-auth/api";
import { UAParser } from "ua-parser-js";
import { auth, hashToken, KODE } from "@/lib/auth";
import { db } from "@/lib/db";
import { PESAN } from "@/lib/pesan";
import { nextAman, skemaBuatSandi, skemaDaftar, skemaMasuk, skemaSandiBaru, skemaUbahSandi } from "@/lib/validasi/aut";

export type HasilAksi<T = object> = ({ ok: true } & T) | { ok: false; pesan: string; field?: string };

export const CALLBACK_VERIFIKASI = "/verifikasi-email/selesai";

function kodeGalat(e: unknown): string | undefined {
  if (isAPIError(e)) return (e.body as { code?: string } | undefined)?.code;
  return undefined;
}

// ───────────── FR-AUT-002 Daftar ─────────────

export async function layananDaftar(input: unknown, headers: Headers): Promise<HasilAksi> {
  const p = skemaDaftar.safeParse(input);
  if (!p.success) return { ok: false, pesan: p.error.issues[0].message, field: String(p.error.issues[0].path[0]) };
  const { nama, email, sandi } = p.data;
  if (await db.user.findUnique({ where: { email }, select: { id: true } })) {
    return { ok: false, field: "email", pesan: PESAN.emailTerdaftar };
  }
  try {
    await auth.api.signUpEmail({ body: { name: nama, email, password: sandi, callbackURL: CALLBACK_VERIFIKASI }, headers });
    return { ok: true };
  } catch (e) {
    const k = kodeGalat(e);
    if (k?.startsWith("USER_ALREADY_EXISTS")) return { ok: false, field: "email", pesan: PESAN.emailTerdaftar };
    console.error("[daftar]", e);
    return { ok: false, pesan: PESAN.galatServer };
  }
}

// ───────────── FR-AUT-004 Masuk ─────────────

export function tujuanSetelahMasuk(role: string, next: string | null | undefined) {
  if (role === "ADMIN") {
    const n = nextAman(next);
    return n?.startsWith("/admin") ? n : "/admin";
  }
  const n = nextAman(next);
  return n && !n.startsWith("/admin") ? n : "/dasbor";
}

export async function layananMasuk(
  input: unknown,
  headers: Headers,
): Promise<HasilAksi<{ tujuan: string; headers?: Headers }>> {
  const p = skemaMasuk.safeParse(input);
  if (!p.success) return { ok: false, pesan: PESAN.masukSalah };
  try {
    const r = await auth.api.signInEmail({ body: { email: p.data.email, password: p.data.sandi }, headers, returnHeaders: true });
    return { ok: true, tujuan: tujuanSetelahMasuk(r.response.user.role as string, p.data.next), headers: r.headers };
  } catch (e) {
    const k = kodeGalat(e);
    if (k === KODE.TERLALU_BANYAK) return { ok: false, pesan: PESAN.masukTerkunci };
    if (k === KODE.AKUN_NONAKTIF) return { ok: false, pesan: PESAN.akunNonaktif() };
    if (isAPIError(e)) return { ok: false, pesan: PESAN.masukSalah };
    console.error("[masuk]", e);
    return { ok: false, pesan: PESAN.galatServer };
  }
}

// ───────────── FR-AUT-003 Verifikasi ─────────────

export async function layananKirimUlang(email: string): Promise<HasilAksi> {
  try {
    await auth.api.sendVerificationEmail({ body: { email: email.toLowerCase(), callbackURL: CALLBACK_VERIFIKASI } });
    return { ok: true };
  } catch (e) {
    if (kodeGalat(e) === KODE.BATAS_KIRIM) return { ok: false, pesan: PESAN.kirimUlangBatas };
    // Email tidak terdaftar atau sudah terverifikasi: jangan bocorkan informasi.
    if (isAPIError(e)) return { ok: true };
    console.error("[kirim-ulang]", e);
    return { ok: false, pesan: PESAN.galatServer };
  }
}

// ───────────── FR-AUT-005 Lupa Kata Sandi ─────────────

export async function layananMintaReset(email: string): Promise<HasilAksi> {
  try {
    await auth.api.requestPasswordReset({ body: { email: email.toLowerCase(), redirectTo: "/lupa-kata-sandi" } });
  } catch (e) {
    console.error("[minta-reset]", e);
  }
  // Pesan selalu sama, apa pun hasilnya.
  return { ok: true };
}

export async function tokenResetBerlaku(token: string) {
  const v = await db.verification.findFirst({ where: { identifier: `reset-password:${token}` } });
  return Boolean(v && v.expiresAt > new Date());
}

export async function layananSandiBaru(input: unknown): Promise<HasilAksi> {
  const p = skemaSandiBaru.safeParse(input);
  if (!p.success) return { ok: false, pesan: p.error.issues[0].message, field: "sandi" };
  try {
    await auth.api.resetPassword({ body: { newPassword: p.data.sandi, token: p.data.token } });
    return { ok: true };
  } catch (e) {
    if (isAPIError(e)) return { ok: false, pesan: PESAN.resetTidakBerlaku };
    console.error("[sandi-baru]", e);
    return { ok: false, pesan: PESAN.galatServer };
  }
}

// ───────────── FR-AUT-008 Keamanan ─────────────

export async function punyaKataSandi(userId: string) {
  const a = await db.account.findFirst({ where: { userId, providerId: "credential", password: { not: null } }, select: { id: true } });
  return Boolean(a);
}

export async function layananUbahSandi(input: unknown, headers: Headers): Promise<HasilAksi<{ headers?: Headers }>> {
  const p = skemaUbahSandi.safeParse(input);
  if (!p.success) return { ok: false, pesan: p.error.issues[0].message, field: String(p.error.issues[0].path[0]) };
  try {
    const r = await auth.api.changePassword({
      body: { currentPassword: p.data.lama, newPassword: p.data.baru, revokeOtherSessions: true },
      headers,
      returnHeaders: true,
    });
    return { ok: true, headers: r.headers };
  } catch (e) {
    const k = kodeGalat(e);
    if (k === "INVALID_PASSWORD" || k === "INVALID_EMAIL_OR_PASSWORD") return { ok: false, field: "lama", pesan: PESAN.sandiSaatIniSalah };
    console.error("[ubah-sandi]", e);
    return { ok: false, pesan: PESAN.galatServer };
  }
}

export async function layananBuatSandi(input: unknown, headers: Headers, userId: string, sesiId: string): Promise<HasilAksi> {
  const p = skemaBuatSandi.safeParse(input);
  if (!p.success) return { ok: false, pesan: p.error.issues[0].message, field: "baru" };
  try {
    await auth.api.setPassword({ body: { newPassword: p.data.baru }, headers });
    await akhiriSesiLain(userId, sesiId);
    return { ok: true };
  } catch (e) {
    console.error("[buat-sandi]", e);
    return { ok: false, pesan: PESAN.galatServer };
  }
}

// ───────────── FR-AUT-006/007 Sesi & Perangkat ─────────────

export async function akhiriSesiLain(userId: string, sesiIdSaatIni: string) {
  await db.session.deleteMany({ where: { userId, id: { not: sesiIdSaatIni } } });
}

export function namaPerangkat(ua: string | null | undefined): string {
  if (!ua) return "Perangkat tidak dikenal";
  const r = UAParser(ua);
  const browser = (r.browser.name ?? "Browser").replace(/^Mobile /, "");
  const os = r.os.name;
  return os ? `${browser} di ${os}` : browser;
}

export async function daftarPerangkat(userId: string, sesiIdSaatIni: string) {
  const sesi = await db.session.findMany({
    where: { userId, expiresAt: { gt: new Date() } },
    orderBy: { lastActiveAt: "desc" },
  });
  return sesi.map((s) => ({
    id: s.id,
    nama: namaPerangkat(s.userAgent),
    seluler: /Android|iPhone|iPad|Mobile/i.test(s.userAgent ?? ""),
    lastActiveAt: s.lastActiveAt,
    ini: s.id === sesiIdSaatIni,
  }));
}

export async function keluarkanPerangkat(userId: string, sesiIdSaatIni: string, targetId: string): Promise<HasilAksi> {
  if (targetId === sesiIdSaatIni) return { ok: false, pesan: "Gunakan menu Keluar untuk perangkat ini." };
  const s = await db.session.findFirst({ where: { id: targetId, userId } });
  if (!s) return { ok: false, pesan: "Perangkat tidak ditemukan." };
  await db.$transaction([
    db.sesiBerakhir.upsert({
      where: { tokenHash: hashToken(s.token) },
      create: { tokenHash: hashToken(s.token), alasan: "perangkat-lain" },
      update: {},
    }),
    db.session.delete({ where: { id: s.id } }),
  ]);
  return { ok: true };
}
