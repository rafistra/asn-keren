import { execSync } from "node:child_process";

// Terapkan migrasi ke basis data uji sebelum test berjalan.
export default function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://asnkeren:asnkeren@localhost:5433/asnkeren_test";
  execSync("pnpm exec prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "pipe" });
}
