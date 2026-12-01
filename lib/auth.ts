import { createHash } from "node:crypto";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { catatPercobaan, terkenaBatas } from "@/lib/batas";
import { db } from "@/lib/db";
import { emailResetSandi, emailVerifikasi, kirimEmail } from "@/lib/email";
import { env, googleAktif } from "@/lib/env";
import { cocokKataSandi, hashKataSandi } from "@/lib/kata-sandi";

export const MAKS_SESI_PESERTA = 2;

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

/** Kode galat yang dipetakan ke copywriting PRD di lapisan UI. */
export const KODE = {
  TERLALU_BANYAK: "TERLALU_BANYAK",
  AKUN_NONAKTIF: "AKUN_NONAKTIF",
  BATAS_KIRIM: "BATAS_KIRIM",
} as const;

/**
 * FR-AUT-006: setelah sesi baru dibuat, akun peserta dengan lebih dari 2 sesi
 * kehilangan sesi yang aktivitas terakhirnya paling lama. Admin tidak dibatasi.
 */
export async function tegakkanBatasSesi(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!user || user.role === "ADMIN") return;
  const sesi = await db.session.findMany({
    where: { userId, expiresAt: { gt: new Date() } },
    orderBy: [{ lastActiveAt: "desc" }, { createdAt: "desc" }],
    select: { id: true, token: true },
  });
  const lebih = sesi.slice(MAKS_SESI_PESERTA);
  if (lebih.length === 0) return;
  await db.$transaction([
    db.sesiBerakhir.createMany({
      data: lebih.map((s) => ({ tokenHash: hashToken(s.token), alasan: "perangkat-lain" })),
      skipDuplicates: true,
    }),
    db.session.deleteMany({ where: { id: { in: lebih.map((s) => s.id) } } }),
  ]);
}

const IDENT_VERIFIKASI = "verifikasi-sekali:";

export const auth = betterAuth({
  appName: "ASN Keren",
  baseURL: env.APP_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.APP_URL, ...env.AUTH_TRUSTED_ORIGINS],
  database: prismaAdapter(db, { provider: "postgresql" }),
  // Batas laju bawaan dimatikan; batas per email/akun ditegakkan di hooks (CLAUDE.md §10).
  rateLimit: { enabled: false },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "PESERTA", input: false },
      status: { type: "string", defaultValue: "AKTIF", input: false },
      premiumSampai: { type: "date", required: false, input: false },
      preferensiTema: { type: "string", defaultValue: "SISTEM", input: false },
    },
  },
  session: {
    // RB-AUT-004: sesi berakhir setelah 30 hari tanpa aktivitas (diperpanjang tiap hari dipakai).
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    additionalFields: {
      lastActiveAt: { type: "date", required: false, input: false },
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      // RB-AUT-001: Google ditautkan ke akun email + kata sandi yang sama.
      trustedProviders: ["google"],
      requireLocalEmailVerified: false,
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    password: {
      hash: hashKataSandi,
      verify: ({ hash, password }) => cocokKataSandi(hash, password),
    },
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await kirimEmail(emailResetSandi(user.email, user.name, url));
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url, token }) => {
      // Token JWT Better Auth bisa dipakai berulang; kami simpan hash-nya agar sekali pakai (FR-AUT-003).
      await db.verification.create({
        data: {
          id: crypto.randomUUID(),
          identifier: IDENT_VERIFIKASI + hashToken(token),
          value: user.id,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
      await kirimEmail(emailVerifikasi(user.email, user.name, url));
    },
  },
  socialProviders: googleAktif()
    ? {
        google: {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
          prompt: "select_account",
        },
      }
    : {},
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await db.user.findUnique({ where: { id: session.userId }, select: { status: true } });
          if (user?.status === "NONAKTIF") {
            throw new APIError("FORBIDDEN", { message: "Akun dinonaktifkan", code: KODE.AKUN_NONAKTIF });
          }
          return { data: { ...session, lastActiveAt: new Date() } };
        },
        after: async (session) => {
          await tegakkanBatasSesi(session.userId);
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-in/email") {
        const email = String(ctx.body?.email ?? "").toLowerCase();
        if (await terkenaBatas("MASUK", email)) {
          throw new APIError("TOO_MANY_REQUESTS", { message: "Terlalu banyak percobaan", code: KODE.TERLALU_BANYAK });
        }
        const user = await db.user.findUnique({ where: { email }, select: { status: true } });
        if (user?.status === "NONAKTIF") {
          throw new APIError("FORBIDDEN", { message: "Akun dinonaktifkan", code: KODE.AKUN_NONAKTIF });
        }
      }
      if (ctx.path === "/verify-email") {
        const token = String(ctx.query?.token ?? "");
        const ident = IDENT_VERIFIKASI + hashToken(token);
        const ada = await db.verification.findFirst({ where: { identifier: ident, expiresAt: { gt: new Date() } } });
        if (!ada) throw ctx.redirect(`${env.APP_URL}/verifikasi-email?status=tidak-berlaku`);
        await db.verification.deleteMany({ where: { identifier: ident } });
      }
      if (ctx.path === "/send-verification-email") {
        const email = String(ctx.body?.email ?? "").toLowerCase();
        if (await terkenaBatas("KIRIM_VERIFIKASI", email)) {
          throw new APIError("TOO_MANY_REQUESTS", { message: "Batas pengiriman tercapai", code: KODE.BATAS_KIRIM });
        }
        await catatPercobaan("KIRIM_VERIFIKASI", email, true);
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-in/email") {
        const email = String(ctx.body?.email ?? "").toLowerCase();
        const r = ctx.context.returned;
        if (isAPIError(r)) {
          if (r.body?.code !== KODE.TERLALU_BANYAK && r.body?.code !== KODE.AKUN_NONAKTIF) {
            await catatPercobaan("MASUK", email, false);
          }
        }
      }
    }),
  },
  plugins: [nextCookies()],
});

export type SesiAuth = typeof auth.$Infer.Session;
