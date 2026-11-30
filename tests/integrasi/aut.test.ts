import { beforeEach, describe, expect, it, vi } from "vitest";

const terkirim: { kepada: string; subjek: string; html: string; teks: string }[] = [];
vi.mock("@/lib/email", async (asli) => ({
  ...(await asli<typeof import("@/lib/email")>()),
  kirimEmail: vi.fn(async (p: (typeof terkirim)[number]) => {
    terkirim.push(p);
    return true;
  }),
}));

import { auth, hashToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { PESAN } from "@/lib/pesan";
import { nextAman, skemaDaftar } from "@/lib/validasi/aut";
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
  tokenResetBerlaku,
  tujuanSetelahMasuk,
} from "@/server/aut/layanan";
import { GET as selesaiVerifikasi } from "@/app/(publik)/(auth)/verifikasi-email/selesai/route";
import { NextRequest } from "next/server";
import { buatAdmin, buatPeserta, hdr, kosongkanDb, masukSebagai, UA_CHROME_ANDROID } from "./bantu";

const emailReset = () => terkirim.filter((e) => e.subjek === "Atur ulang kata sandi ASN Keren");
const urlDari = (html: string) => {
  const m = html.match(/href="([^"]+)"/);
  return m![1].replace(/&amp;/g, "&");
};

beforeEach(async () => {
  await kosongkanDb();
  terkirim.length = 0;
});

describe("FR-AUT-002 Daftar dengan Email", () => {
  it("FR-AUT-002: validasi field Nama 3–100, email valid, kata sandi ≥ 8 dengan huruf dan angka, checkbox wajib", () => {
    const dasar = { nama: "Rafi", email: "a@b.id", sandi: "abcdefg1", setuju: true };
    expect(skemaDaftar.safeParse(dasar).success).toBe(true);
    expect(skemaDaftar.safeParse({ ...dasar, nama: "Ra" }).success).toBe(false);
    expect(skemaDaftar.safeParse({ ...dasar, nama: "x".repeat(101) }).success).toBe(false);
    expect(skemaDaftar.safeParse({ ...dasar, email: "bukan-email" }).success).toBe(false);
    expect(skemaDaftar.safeParse({ ...dasar, sandi: "abcdefgh" }).success).toBe(false);
    expect(skemaDaftar.safeParse({ ...dasar, sandi: "12345678" }).success).toBe(false);
    expect(skemaDaftar.safeParse({ ...dasar, sandi: "abc12" }).success).toBe(false);
    expect(skemaDaftar.safeParse({ ...dasar, setuju: false }).success).toBe(false);
  });

  it("FR-AUT-002: berhasil → akun GRT belum terverifikasi dan email verifikasi dikirim", async () => {
    const r = await layananDaftar({ nama: "Dinda Lestari", email: "Dinda@Contoh.id", sandi: "rahasia123", setuju: true }, hdr());
    expect(r.ok).toBe(true);
    const u = await db.user.findUniqueOrThrow({ where: { email: "dinda@contoh.id" } });
    expect(u.role).toBe("PESERTA");
    expect(u.emailVerified).toBe(false);
    expect(u.premiumSampai).toBeNull();
    expect(terkirim[0].subjek).toBe("Verifikasi email akun ASN Keren Anda");
    expect(terkirim[0].html).toContain("Verifikasi Email");
  });

  it("FR-AUT-002: email sudah terdaftar → pesan di bawah field Email", async () => {
    await buatPeserta({ email: "ada@contoh.id" });
    const r = await layananDaftar({ nama: "Orang Lain", email: "ada@contoh.id", sandi: "rahasia123", setuju: true }, hdr());
    expect(r).toEqual({ ok: false, field: "email", pesan: "Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa Kata Sandi." });
  });

  it("FR-AUT-002: kata sandi disimpan sebagai hash Argon2id (NFR-003)", async () => {
    await layananDaftar({ nama: "Dinda Lestari", email: "h@contoh.id", sandi: "rahasia123", setuju: true }, hdr());
    const a = await db.account.findFirstOrThrow({ where: { user: { email: "h@contoh.id" } } });
    expect(a.password).toMatch(/^\$argon2id\$/);
  });
});

describe("FR-AUT-003 Verifikasi Email", () => {
  it("FR-AUT-003: tautan valid → terverifikasi, otomatis masuk, ke halaman selesai; tautan hanya sekali pakai", async () => {
    await layananDaftar({ nama: "Dinda Lestari", email: "v@contoh.id", sandi: "rahasia123", setuju: true }, hdr());
    const url = urlDari(terkirim[0].html);
    expect(url).toContain("/api/auth/verify-email?token=");
    const r1 = await auth.handler(new Request(url));
    expect(r1.status).toBe(302);
    expect(r1.headers.get("location")).toContain("/verifikasi-email/selesai");
    expect(r1.headers.getSetCookie().some((c) => c.includes("session_token"))).toBe(true);
    expect((await db.user.findUniqueOrThrow({ where: { email: "v@contoh.id" } })).emailVerified).toBe(true);

    const r2 = await auth.handler(new Request(url));
    expect(r2.headers.get("location")).toContain("/verifikasi-email?status=tidak-berlaku");
  });

  it("FR-AUT-003: tautan berlaku 24 jam", async () => {
    await layananDaftar({ nama: "Dinda Lestari", email: "e@contoh.id", sandi: "rahasia123", setuju: true }, hdr());
    const v = await db.verification.findFirstOrThrow({ where: { identifier: { startsWith: "verifikasi-sekali:" } } });
    const jam = (v.expiresAt.getTime() - Date.now()) / 3_600_000;
    expect(jam).toBeGreaterThan(23.9);
    expect(jam).toBeLessThanOrEqual(24);
  });

  it("FR-AUT-003: halaman selesai → /dasbor dengan toast; galat → status tidak berlaku", async () => {
    const ok = await selesaiVerifikasi(new NextRequest("http://localhost:3000/verifikasi-email/selesai"));
    expect(ok.headers.get("location")).toBe("http://localhost:3000/dasbor");
    expect(decodeURIComponent(ok.cookies.get("flash")!.value)).toContain("Email berhasil diverifikasi.");
    const g = await selesaiVerifikasi(new NextRequest("http://localhost:3000/verifikasi-email/selesai?error=TOKEN_EXPIRED"));
    expect(g.headers.get("location")).toBe("http://localhost:3000/verifikasi-email?status=tidak-berlaku");
  });

  it("FR-AUT-003: kirim ulang maksimal 5 kali per jam", async () => {
    const { email } = await buatPeserta({ verified: false });
    for (let i = 0; i < 5; i++) expect((await layananKirimUlang(email)).ok).toBe(true);
    expect(await layananKirimUlang(email)).toEqual({ ok: false, pesan: "Batas pengiriman tercapai. Coba lagi dalam 1 jam." });
  });

  it("FR-AUT-003: akun belum terverifikasi tetap bisa masuk", async () => {
    const { email, sandi } = await buatPeserta({ verified: false });
    expect((await layananMasuk({ email, sandi }, hdr())).ok).toBe(true);
  });
});

describe("FR-AUT-004 Masuk dengan Email", () => {
  it("FR-AUT-004: email atau kata sandi salah → pesan umum", async () => {
    const { email } = await buatPeserta();
    expect(await layananMasuk({ email, sandi: "salah12345" }, hdr())).toEqual({ ok: false, pesan: "Email atau kata sandi salah." });
    expect(await layananMasuk({ email: "tidakada@contoh.id", sandi: "salah12345" }, hdr())).toEqual({ ok: false, pesan: "Email atau kata sandi salah." });
  });

  it("FR-AUT-004: 5 kali gagal dalam 15 menit → dikunci", async () => {
    const { email, sandi } = await buatPeserta();
    for (let i = 0; i < 5; i++) await layananMasuk({ email, sandi: "salah12345" }, hdr());
    expect(await layananMasuk({ email, sandi }, hdr())).toEqual({ ok: false, pesan: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." });
    // Percobaan lebih dari 15 menit lalu tidak dihitung.
    await db.percobaan.updateMany({ data: { waktu: new Date(Date.now() - 16 * 60_000) } });
    expect((await layananMasuk({ email, sandi }, hdr())).ok).toBe(true);
  });

  it("FR-AUT-004: akun dinonaktifkan → pesan dengan email bantuan", async () => {
    const { user, email, sandi } = await buatPeserta();
    await db.user.update({ where: { id: user.id }, data: { status: "NONAKTIF" } });
    expect(await layananMasuk({ email, sandi }, hdr())).toEqual({
      ok: false,
      pesan: "Akun Anda dinonaktifkan. Hubungi kami di bantuan@localhost untuk informasi lebih lanjut.",
    });
  });

  it("FR-AUT-004: berhasil → ?next=, default GRT/PRM ke /dasbor dan ADM ke /admin", async () => {
    const { email, sandi } = await buatPeserta();
    expect(await layananMasuk({ email, sandi, next: "/paket/klaim" }, hdr())).toMatchObject({ ok: true, tujuan: "/paket/klaim" });
    expect(await layananMasuk({ email, sandi }, hdr())).toMatchObject({ ok: true, tujuan: "/dasbor" });
    const a = await buatAdmin();
    expect(await layananMasuk({ email: a.email, sandi: a.sandi }, hdr())).toMatchObject({ ok: true, tujuan: "/admin" });
    expect(tujuanSetelahMasuk("PESERTA", "//evil.com")).toBe("/dasbor");
    expect(nextAman("https://evil.com")).toBeNull();
  });

  it("RB-AUT-004: sesi berakhir setelah 30 hari tanpa aktivitas", async () => {
    const { email, sandi } = await buatPeserta();
    const { token } = await masukSebagai(email, sandi);
    const s = await db.session.findUniqueOrThrow({ where: { token } });
    const hari = (s.expiresAt.getTime() - Date.now()) / 86_400_000;
    expect(Math.round(hari)).toBe(30);
  });
});

describe("FR-AUT-005 Lupa Kata Sandi", () => {
  it("FR-AUT-005: pesan sama apa pun hasilnya", async () => {
    await buatPeserta({ email: "lupa@contoh.id" });
    expect(await layananMintaReset("lupa@contoh.id")).toEqual({ ok: true });
    expect(await layananMintaReset("tidakada@contoh.id")).toEqual({ ok: true });
    expect(emailReset()).toHaveLength(1);
    expect(PESAN.resetTerkirim).toBe("Jika email terdaftar, tautan reset telah dikirim. Periksa kotak masuk atau folder spam.");
  });

  it("FR-AUT-005: tautan berlaku 60 menit, sekali pakai, dan mengakhiri semua sesi", async () => {
    const { email, sandi } = await buatPeserta({ email: "r@contoh.id" });
    await masukSebagai(email, sandi);
    await layananMintaReset(email);
    const url = urlDari(emailReset()[0].html);
    const token = url.match(/reset-password\/([^?]+)/)![1];
    const v = await db.verification.findFirstOrThrow({ where: { identifier: `reset-password:${token}` } });
    expect(Math.round((v.expiresAt.getTime() - Date.now()) / 60_000)).toBe(60);
    expect(await tokenResetBerlaku(token)).toBe(true);

    expect(await layananSandiBaru({ token, sandi: "sandibaru9" })).toEqual({ ok: true });
    expect(await db.session.count({ where: { user: { email } } })).toBe(0);
    expect(await layananSandiBaru({ token, sandi: "sandibaru9" })).toEqual({ ok: false, pesan: "Tautan reset tidak berlaku lagi. Minta tautan baru." });
    expect((await layananMasuk({ email, sandi: "sandibaru9" }, hdr())).ok).toBe(true);
  });

  it("FR-AUT-005: aturan kata sandi baru sama seperti FR-AUT-002", async () => {
    expect((await layananSandiBaru({ token: "x", sandi: "pendek" })).ok).toBe(false);
  });

  it("FR-AUT-005: akun Google tanpa kata sandi tetap menerima tautan dan bisa membuat kata sandi pertama", async () => {
    const { user, email } = await buatPeserta({ email: "g@contoh.id" });
    await db.account.updateMany({ where: { userId: user.id }, data: { providerId: "google", password: null } });
    await layananMintaReset(email);
    const token = urlDari(emailReset()[0].html).match(/reset-password\/([^?]+)/)![1];
    expect((await layananSandiBaru({ token, sandi: "pertama123" })).ok).toBe(true);
    expect(await db.account.count({ where: { userId: user.id, providerId: "credential" } })).toBe(1);
  });
});

describe("FR-AUT-006 Batas 2 Sesi Aktif", () => {
  it("FR-AUT-006: login ketiga mengakhiri sesi dengan aktivitas terakhir paling lama", async () => {
    const { user, email, sandi } = await buatPeserta();
    const a = await masukSebagai(email, sandi);
    const b = await masukSebagai(email, sandi);
    await db.session.update({ where: { token: a.token }, data: { lastActiveAt: new Date(Date.now() - 60_000) } });
    await db.session.update({ where: { token: b.token }, data: { lastActiveAt: new Date(Date.now() - 3_600_000) } });
    const c = await masukSebagai(email, sandi);
    const sisa = await db.session.findMany({ where: { userId: user.id } });
    expect(sisa.map((s) => s.token).sort()).toEqual([a.token, c.token].sort());
    const tanda = await db.sesiBerakhir.findUnique({ where: { tokenHash: hashToken(b.token) } });
    expect(tanda?.alasan).toBe("perangkat-lain");
    expect(PESAN.keluarPerangkatLain).toBe("Anda keluar karena akun ini masuk di perangkat lain.");
    // Permintaan berikutnya dengan cookie lama tidak lagi punya sesi.
    expect(await auth.api.getSession({ headers: hdr(undefined, b.cookie) })).toBeNull();
  });

  it("FR-AUT-006: akun Admin tidak dibatasi", async () => {
    const { user, email, sandi } = await buatAdmin();
    for (let i = 0; i < 4; i++) await masukSebagai(email, sandi);
    expect(await db.session.count({ where: { userId: user.id } })).toBe(4);
  });
});

describe("FR-AUT-007 Daftar Perangkat Aktif", () => {
  it("FR-AUT-007: menampilkan browser + OS, aktivitas terakhir, dan penanda perangkat ini", async () => {
    const { user, email, sandi } = await buatPeserta();
    const a = await masukSebagai(email, sandi, UA_CHROME_ANDROID);
    const b = await masukSebagai(email, sandi);
    const sa = await db.session.findUniqueOrThrow({ where: { token: a.token } });
    const daftar = await daftarPerangkat(user.id, sa.id);
    expect(daftar).toHaveLength(2);
    expect(daftar.find((d) => d.ini)?.nama).toBe("Chrome di Android");
    expect(daftar.find((d) => !d.ini)?.nama).toBe("Firefox di Windows");

    const sb = await db.session.findUniqueOrThrow({ where: { token: b.token } });
    expect((await keluarkanPerangkat(user.id, sa.id, sa.id)).ok).toBe(false);
    expect(await keluarkanPerangkat(user.id, sa.id, sb.id)).toEqual({ ok: true });
    expect(await db.session.count({ where: { userId: user.id } })).toBe(1);
  });

  it("FR-AUT-007: tidak bisa mengeluarkan sesi akun lain", async () => {
    const p1 = await buatPeserta();
    const p2 = await buatPeserta();
    const a = await masukSebagai(p1.email, p1.sandi);
    const b = await masukSebagai(p2.email, p2.sandi);
    const sa = await db.session.findUniqueOrThrow({ where: { token: a.token } });
    const sb = await db.session.findUniqueOrThrow({ where: { token: b.token } });
    expect((await keluarkanPerangkat(p1.user.id, sa.id, sb.id)).ok).toBe(false);
  });
});

describe("FR-AUT-008 Pengaturan Akun", () => {
  it("FR-AUT-008: kata sandi saat ini salah → pesan di bawah field", async () => {
    const { email, sandi } = await buatPeserta();
    const a = await masukSebagai(email, sandi);
    expect(await layananUbahSandi({ lama: "salahbanget1", baru: "baru12345" }, hdr(undefined, a.cookie))).toEqual({
      ok: false,
      field: "lama",
      pesan: "Kata sandi saat ini salah.",
    });
  });

  it("FR-AUT-008: ubah kata sandi berhasil → sesi lain diakhiri, sesi ini tetap aktif", async () => {
    const { user, email, sandi } = await buatPeserta();
    await masukSebagai(email, sandi);
    const ini = await masukSebagai(email, sandi);
    const r = await layananUbahSandi({ lama: sandi, baru: "baru12345" }, hdr(undefined, ini.cookie));
    expect(r.ok).toBe(true);
    expect(await db.session.count({ where: { userId: user.id } })).toBe(1);
    expect((await layananMasuk({ email, sandi: "baru12345" }, hdr())).ok).toBe(true);
  });

  it("FR-AUT-008: akun Google tanpa kata sandi bisa membuat kata sandi", async () => {
    const { user, email, sandi } = await buatPeserta();
    await masukSebagai(email, sandi);
    const ini = await masukSebagai(email, sandi);
    await db.account.deleteMany({ where: { userId: user.id } });
    await db.account.create({ data: { id: crypto.randomUUID(), userId: user.id, providerId: "google", accountId: "g-1" } });
    const s = await db.session.findUniqueOrThrow({ where: { token: ini.token } });
    expect((await layananBuatSandi({ baru: "buatbaru1" }, hdr(undefined, ini.cookie), user.id, s.id)).ok).toBe(true);
    expect(await db.account.count({ where: { userId: user.id, providerId: "credential" } })).toBe(1);
    expect(await db.session.count({ where: { userId: user.id } })).toBe(1);
  });
});

describe("FR-AUT-001 Daftar & Masuk dengan Google", () => {
  it("FR-AUT-001/RB-AUT-001: Google ditautkan ke akun email yang sama tanpa membuat akun ganda", () => {
    const linking = auth.options.account?.accountLinking;
    expect(linking?.enabled).toBe(true);
    expect(linking?.trustedProviders).toContain("google");
    // Akun email yang belum terverifikasi pun ditautkan, karena Google membuktikan kepemilikan email.
    expect(linking?.requireLocalEmailVerified).toBe(false);
  });
  it("FR-AUT-001: pesan batal dan gagal sesuai copywriting", () => {
    expect(PESAN.googleBatal).toBe("Masuk dengan Google dibatalkan.");
    expect(PESAN.googleGagal).toBe("Tidak dapat terhubung ke Google. Coba lagi atau masuk dengan email.");
  });
});

describe("FR-AUT-009 Keluar", () => {
  it("FR-AUT-009: keluar mengakhiri sesi perangkat ini saja", async () => {
    const { user, email, sandi } = await buatPeserta();
    const a = await masukSebagai(email, sandi);
    await masukSebagai(email, sandi);
    await auth.api.signOut({ headers: hdr(undefined, a.cookie) });
    expect(await db.session.count({ where: { userId: user.id } })).toBe(1);
    expect(await db.session.findUnique({ where: { token: a.token } })).toBeNull();
  });
});
