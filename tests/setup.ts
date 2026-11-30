import { config } from "dotenv";

config({ path: ".env" });
// Test selalu memakai basis data uji (CLAUDE.md §9), bukan basis data pengembangan.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgresql://asnkeren:asnkeren@localhost:5433/asnkeren_test";
process.env.APP_URL = "http://localhost:3000";
process.env.LYNK_MERCHANT_KEY = "kunci-uji";
