import { expect, test } from "@playwright/test";
import { masuk } from "./bantu";

test("FR-BRD-005: header Pengunjung dan Peserta, menu aktif, menu avatar, drawer mobile", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Menu utama" }).first();
  for (const m of ["Info Rekrutmen", "Cek Formasi", "Paket"]) await expect(nav.getByRole("link", { name: m })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Masuk", exact: true })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Daftar Gratis" })).toBeVisible();
  // FR-BRD-001: "Coba Tryout Gratis" untuk Pengunjung → /daftar.
  await expect(page.getByRole("link", { name: "Coba Tryout Gratis" }).first()).toHaveAttribute("href", "/daftar");
  await expect(page.getByText("ASN Keren tidak berafiliasi dengan BKN atau KemenPAN-RB.")).toBeVisible();

  await masuk(page, "premium@uji.local");
  await page.goto("/tryout");
  const navP = page.getByRole("navigation", { name: "Menu utama" }).first();
  for (const m of ["Dasbor", "Tryout", "Belajar", "Riwayat", "Info Rekrutmen", "Cek Formasi"]) await expect(navP.getByRole("link", { name: m })).toBeVisible();
  await expect(navP.getByRole("link", { name: "Tryout" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: "Menu akun" })).toContainText("Premium");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Coba Tryout Gratis" }).first()).toHaveAttribute("href", "/tryout");
  await page.getByRole("button", { name: "Menu akun" }).click();
  await expect(page.getByRole("menuitem", { name: "Akun Saya" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Paket Saya" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Keluar" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Buka menu" })).toBeVisible();
  await page.getByRole("button", { name: "Buka menu" }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Riwayat" })).toBeVisible();
});

test("FR-AUT-012: Pengunjung → /masuk?next=; non-Admin di /admin → 404; /masuk saat sudah masuk → /dasbor", async ({ page }) => {
  await page.goto("/riwayat");
  await expect(page).toHaveURL(/\/masuk\?next=%2Friwayat$/);
  const r = await page.goto("/admin/pengguna");
  expect(r?.status()).toBe(404);
  await expect(page.getByText("Halaman tidak ditemukan")).toBeVisible();
  await masuk(page, "gratis@uji.local");
  expect((await page.goto("/admin"))?.status()).toBe(404);
  await page.goto("/masuk");
  await expect(page).toHaveURL(/\/dasbor$/);
  // FR-AUT-009: keluar tanpa dialog → "/".
  await page.getByRole("button", { name: "Menu akun" }).click();
  await page.getByRole("menuitem", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/dasbor");
  await expect(page).toHaveURL(/\/masuk/);
});

test("FR-AUT-012: Admin masuk → /admin", async ({ page }) => {
  await masuk(page, "admin@uji.local");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Dasbor" })).toBeVisible();
});
