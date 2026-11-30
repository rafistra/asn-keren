import { execSync } from "node:child_process";

// Basis data uji dikosongkan lalu diisi seed uji (2 paket gratis, 2 paket premium).
export default function globalSetup() {
  const env = { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://asnkeren:asnkeren@localhost:5433/asnkeren_test" };
  execSync("pnpm exec prisma migrate deploy", { env, stdio: "pipe" });
  execSync("pnpm exec tsx tests/e2e/reset-db.ts", { env, stdio: "inherit" });
}
