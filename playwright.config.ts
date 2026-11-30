import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const DB_UJI = process.env.TEST_DATABASE_URL ?? "postgresql://asnkeren:asnkeren@localhost:5433/asnkeren_test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: [["list"]],
  globalSetup: "./tests/e2e/global-setup.ts",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    locale: "id-ID",
    timezoneId: "Asia/Makassar",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm exec next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/masuk`,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_DIST_DIR: ".next-e2e",
      DATABASE_URL: DB_UJI,
      APP_URL: `http://localhost:${PORT}`,
      SMTP_HOST: "localhost",
      SMTP_PORT: "1025",
      LYNK_MERCHANT_KEY: "kunci-uji",
      BETTER_AUTH_SECRET: "rahasia-e2e-yang-cukup-panjang-0123456789",
    },
  },
});
