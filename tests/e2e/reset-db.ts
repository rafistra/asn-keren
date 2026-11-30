import { db } from "../../lib/db";

async function main() {
  const t = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE ${t.map((x) => `"${x.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
  await db.$disconnect();
}
main().then(() => import("../../prisma/seed.test"));
