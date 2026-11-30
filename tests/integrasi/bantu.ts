import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { bersihkanCachePemeliharaan } from "@/server/kon/pemeliharaan";

/** Kosongkan semua tabel aplikasi di basis data uji. */
export async function kosongkanDb() {
  bersihkanCachePemeliharaan();
  const tabel = await db.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tabel.length === 0) return;
  await db.$executeRawUnsafe(`TRUNCATE ${tabel.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
}

export const UA_CHROME_ANDROID =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
export const UA_FIREFOX_WIN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0";

export const hdr = (ua = UA_FIREFOX_WIN, cookie?: string) => {
  const h = new Headers({ "user-agent": ua });
  if (cookie) h.set("cookie", cookie);
  return h;
};

/** Ambil cookie sesi dari header Set-Cookie respons Better Auth. */
export function cookieDari(h: Headers | undefined | null): string {
  const set = h?.getSetCookie?.() ?? [];
  return set.map((c) => c.split(";")[0]).join("; ");
}

let n = 0;
export async function buatPeserta(opsi: { email?: string; sandi?: string; nama?: string; verified?: boolean; premiumSampai?: Date | null } = {}) {
  n += 1;
  const email = opsi.email ?? `peserta${n}-${Date.now()}@contoh.id`;
  const sandi = opsi.sandi ?? "rahasia123";
  await auth.api.signUpEmail({ body: { name: opsi.nama ?? "Rafi Fadhil", email, password: sandi }, headers: hdr() });
  const user = await db.user.update({
    where: { email },
    data: { emailVerified: opsi.verified ?? true, premiumSampai: opsi.premiumSampai ?? null },
  });
  // signUp membuat sesi otomatis; hapus agar test mulai bersih.
  await db.session.deleteMany({ where: { userId: user.id } });
  return { user, email, sandi };
}

export async function buatAdmin() {
  const { user, email, sandi } = await buatPeserta({ nama: "Admin Uji" });
  await db.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
  return { user: { ...user, role: "ADMIN" as const }, email, sandi };
}

export async function masukSebagai(email: string, sandi: string, ua?: string) {
  const r = await auth.api.signInEmail({ body: { email, password: sandi }, headers: hdr(ua), returnHeaders: true });
  return { cookie: cookieDari(r.headers), token: r.response.token, userId: r.response.user.id };
}
