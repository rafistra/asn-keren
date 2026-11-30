import { expect, type Page } from "@playwright/test";
import pg from "pg";

export const DB_UJI = process.env.TEST_DATABASE_URL ?? "postgresql://asnkeren:asnkeren@localhost:5433/asnkeren_test";

/** Kueri langsung ke basis data uji untuk menyiapkan atau memeriksa keadaan. */
export async function sql<T = Record<string, unknown>>(q: string, params: unknown[] = []): Promise<T[]> {
  const c = new pg.Client({ connectionString: DB_UJI });
  await c.connect();
  try {
    return (await c.query(q, params)).rows as T[];
  } finally {
    await c.end();
  }
}

export async function masuk(page: Page, email: string, sandi = "Rahasia123") {
  await page.goto("/masuk");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata Sandi", { exact: true }).fill(sandi);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page).not.toHaveURL(/\/masuk/);
}

/** Ambil tautan pertama dari email terbaru di Mailpit untuk penerima tertentu. */
export async function tautanEmailTerbaru(kepada: string, subjek: string): Promise<string> {
  for (let i = 0; i < 30; i++) {
    const r = await fetch(`http://localhost:8025/api/v1/search?query=${encodeURIComponent(`to:${kepada} subject:"${subjek}"`)}`);
    const j = (await r.json()) as { messages?: { ID: string }[] };
    if (j.messages?.length) {
      const m = await (await fetch(`http://localhost:8025/api/v1/message/${j.messages[0].ID}`)).json();
      const href = String(m.HTML).match(/href="([^"]+)"/)![1];
      return href.replace(/&amp;/g, "&");
    }
    await new Promise((res) => setTimeout(res, 500));
  }
  throw new Error("Email tidak ditemukan di Mailpit");
}
