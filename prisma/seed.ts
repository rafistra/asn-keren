// Seed produksi/pengembangan: akun Admin, Aturan CAT awal, topik awal, pengaturan paket (CLAUDE.md §4).
import "dotenv/config";
import { db } from "../lib/db";
import { hashKataSandi } from "../lib/kata-sandi";
import { seedKonten } from "./seed-konten";

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  const sandi = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !sandi) {
    console.warn("SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD kosong, akun Admin tidak dibuat.");
    return;
  }
  const ada = await db.user.findUnique({ where: { email } });
  if (ada) {
    console.log(`Admin ${email} sudah ada.`);
    return;
  }
  const id = crypto.randomUUID();
  await db.user.create({
    data: {
      id,
      name: "Admin",
      email,
      emailVerified: true,
      role: "ADMIN",
      accounts: { create: { id: crypto.randomUUID(), providerId: "credential", accountId: id, password: await hashKataSandi(sandi) } },
    },
  });
  console.log(`Admin ${email} dibuat.`);
}

async function main() {
  await seedAdmin();
  await seedKonten(db);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
