import { expect, test } from "@playwright/test";
import { masuk, sql } from "./bantu";

// Alur inti 4 (CLAUDE.md §9): Layar CAT — autosave, muat ulang halaman, dan waktu habis.
test("FR-TRY-003/004/006: autosave, pintasan keyboard, ragu-ragu, dan pemulihan setelah muat ulang", async ({ page }) => {
  await sql(`DELETE FROM "Jawaban"; DELETE FROM "SesiTryout"`);
  await masuk(page, "gratis@uji.local");
  await page.goto("/tryout?tab=gratis");
  await page.getByRole("link", { name: "Mulai" }).first().click();
  await page.getByLabel("Saya sudah membaca petunjuk").check();
  await page.getByRole("button", { name: "Mulai Tryout" }).click();
  await expect(page).toHaveURL(/\/ujian$/);
  await expect(page.getByText("Soal nomor 1")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sebelumnya" })).toBeDisabled();

  await page.getByRole("radio", { name: /^B\./ }).check({ force: true });
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Soal nomor 2")).toBeVisible();
  await page.keyboard.press("c");
  await page.keyboard.press("r");
  await page.getByRole("button", { name: "Soal 5, belum dijawab" }).click();
  await expect(page.getByText("Soal nomor 5")).toBeVisible();
  await expect(page.getByText("Tersimpan", { exact: true })).toBeVisible();
  await expect(page.getByText("Terjawab 2 · Ragu-ragu 1 · Belum 108")).toBeVisible();
  // Penanda bentuk: nomor ragu-ragu memakai label status sendiri.
  await expect(page.getByRole("button", { name: "Soal 2, ragu-ragu" })).toBeVisible();
  await page.waitForTimeout(1200);

  page.on("dialog", (d) => d.accept());
  await page.reload();
  await expect(page.getByText("Soal nomor 5")).toBeVisible();
  await expect(page.getByText("Terjawab 2 · Ragu-ragu 1 · Belum 108")).toBeVisible();
  await page.getByRole("button", { name: "Soal 1, terjawab" }).click();
  await expect(page.getByRole("radio", { name: /^B\./ })).toBeChecked();
});

test("FR-TRY-005: waktu habis → sesi ditutup server dan halaman diarahkan ke hasil dengan alert", async ({ page }) => {
  await masuk(page, "gratis@uji.local");
  const [s] = await sql<{ id: string; paketId: string }>(`SELECT id, "paketId" FROM "SesiTryout" WHERE status='BERJALAN' LIMIT 1`);
  // Percepat: sisa waktu 8 detik.
  await sql(`UPDATE "SesiTryout" SET "batasWaktu" = now() + interval '8 seconds' WHERE id = $1`, [s.id]);
  page.on("dialog", (d) => d.accept());
  await page.goto(`/tryout/${s.paketId}/ujian`);
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/hasil/${s.id}\\?waktuHabis=1`), { timeout: 30_000 });
  const [row] = await sql<{ status: string; waktuHabis: boolean }>(`SELECT status, "waktuHabis" FROM "SesiTryout" WHERE id=$1`, [s.id]);
  expect(row).toEqual({ status: "SELESAI", waktuHabis: true });
});

test("FR-TRY-005: Akhiri Tes menampilkan ringkasan lalu menutup sesi", async ({ page }) => {
  await sql(`DELETE FROM "Jawaban"; DELETE FROM "SesiTryout"`);
  await masuk(page, "gratis@uji.local");
  await page.goto("/tryout?tab=gratis");
  await page.getByRole("link", { name: "Mulai" }).first().click();
  await page.getByLabel("Saya sudah membaca petunjuk").check();
  await page.getByRole("button", { name: "Mulai Tryout" }).click();
  await expect(page.getByText("Soal nomor 1")).toBeVisible();
  await page.keyboard.press("a");
  await page.getByRole("button", { name: "Akhiri Tes" }).first().click();
  await expect(page.getByRole("alertdialog")).toContainText("Akhiri tes sekarang?");
  await expect(page.getByRole("alertdialog")).toContainText("Terjawab 1 · Ragu-ragu 0 · Belum dijawab 109");
  await expect(page.getByRole("alertdialog")).toContainText("Jawaban tidak bisa diubah setelah tes diakhiri.");
  await page.getByRole("alertdialog").getByRole("button", { name: "Akhiri Tes" }).click();
  await expect(page).toHaveURL(/\/hasil\/[^/?]+$/);
});

test("FR-TRY-005: sisa waktu ≤ 5 menit → toast satu kali dan timer berwarna peringatan", async ({ page }) => {
  await sql(`DELETE FROM "Jawaban"; DELETE FROM "SesiTryout"`);
  await masuk(page, "gratis@uji.local");
  await page.goto("/tryout?tab=gratis");
  await page.getByRole("link", { name: "Mulai" }).first().click();
  await page.getByLabel("Saya sudah membaca petunjuk").check();
  await page.getByRole("button", { name: "Mulai Tryout" }).click();
  await expect(page.getByText("Soal nomor 1")).toBeVisible();
  await sql(`UPDATE "SesiTryout" SET "batasWaktu" = now() + interval '4 minutes' WHERE status='BERJALAN'`);
  page.on("dialog", (d) => d.accept());
  await page.reload();
  await expect(page.getByText("Sisa waktu 5 menit.")).toBeVisible();
  await expect(page.getByRole("timer")).toHaveClass(/text-warning/);
  await expect(page.getByRole("timer")).toHaveText(/00:0[34]:\d\d/);
});
