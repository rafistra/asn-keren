// Seed data uji (CLAUDE.md §9): 2 paket gratis dan 2 paket premium dengan soal buatan sendiri.
// Jalankan: DATABASE_URL=<db uji> pnpm exec tsx prisma/seed.test.ts
import "dotenv/config";
import { db } from "../lib/db";
import { hashKataSandi } from "../lib/kata-sandi";
import { buatPaketUji, siapkanAturanDanTopik } from "./data-uji";

async function akun(email: string, nama: string, role: "ADMIN" | "PESERTA", premium = false) {
  if (await db.user.findUnique({ where: { email } })) return;
  const id = crypto.randomUUID();
  await db.user.create({
    data: {
      id, name: nama, email, emailVerified: true, role,
      premiumSampai: premium ? new Date(Date.now() + 365 * 86_400_000) : null,
      accounts: { create: { id: crypto.randomUUID(), providerId: "credential", accountId: id, password: await hashKataSandi("Rahasia123") } },
    },
  });
}

async function main() {
  await siapkanAturanDanTopik(db);
  if ((await db.paketTryout.count()) === 0) {
    await buatPaketUji(db, "Tryout SKD Gratis #1", "GRATIS", { urutan: 1 });
    await buatPaketUji(db, "Tryout SKD Gratis #2", "GRATIS", { urutan: 2 });
    await buatPaketUji(db, "Tryout SKD Premium #1", "PREMIUM", { urutan: 3 });
    await buatPaketUji(db, "Tryout SKD Premium #2", "PREMIUM", { urutan: 4 });
  }
  await akun("admin@uji.local", "Admin Uji", "ADMIN");
  await akun("gratis@uji.local", "Dinda Lestari", "PESERTA");
  await akun("premium@uji.local", "Rafi Fadhil", "PESERTA", true);
  console.log("Seed uji selesai.");
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
