import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { buatXlsx, KOLOM_IMPOR } from "../../lib/impor-soal";
import { masuk, sql } from "./bantu";

// Alur inti 3 (CLAUDE.md §9): Admin mengimpor soal → menayangkan soal → menyusun paket → paket tampil di /tryout.
test("FR-KON-002/003/005/006: impor soal, tayangkan, susun paket, tayangkan paket, tampil untuk peserta", async ({ page, browser }, info) => {
  const kode = `E2E${Date.now()}`;
  const namaAturan = `Mini ${kode}`;
  const namaPaket = `Tryout ${kode}`;

  // Siapkan file Excel: 1 TWK, 1 TIU, 1 TKP valid dan 1 baris error.
  const file = path.join(info.outputDir, "soal.xlsx");
  const buf = await buatXlsx(KOLOM_IMPOR, [
    ["TWK", "Pancasila", `${kode} soal TWK`, "a", "b", "c", "d", "e", "A", "", "", "", "", "", "Pembahasan TWK"],
    ["TIU", "Numerik", `${kode} soal TIU`, "1", "2", "3", "4", "5", "C", "", "", "", "", "", "Pembahasan TIU"],
    ["TKP", "Pelayanan Publik", `${kode} soal TKP`, "a", "b", "c", "d", "e", "", "1", "2", "3", "4", "5", "Pembahasan TKP"],
    ["TWK", "Pancasila", `${kode} soal rusak`, "a", "b", "c", "d", "e", "Z", "", "", "", "", "", "x"],
  ]);
  await mkdir(info.outputDir, { recursive: true });
  await writeFile(file, buf);

  await masuk(page, "admin@uji.local");

  // 1. Versi Aturan CAT kecil agar paket cukup 3 soal.
  await page.goto("/admin/aturan-cat");
  await page.getByRole("button", { name: "Buat Versi Baru" }).click();
  await expect(page).toHaveURL(/versi=/);
  await page.getByLabel("Nama Versi").fill(namaAturan);
  for (const s of ["TWK", "TIU", "TKP"]) await page.getByLabel(`Jumlah soal ${s}`).fill("1");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByText("Aturan CAT disimpan.")).toBeVisible();

  // 2. Impor soal.
  await page.goto("/admin/soal/impor");
  await page.getByLabel("Pilih file .xlsx").setInputFiles(file);
  await expect(page.getByText("3 valid · 1 error")).toBeVisible();
  await expect(page.getByText(/Baris 5: Kunci harus A–E/)).toBeVisible();
  await page.getByRole("button", { name: "Impor 3 Soal Valid" }).click();
  await expect(page.getByText("3 soal berhasil diimpor sebagai Draf.")).toBeVisible();
  await page.getByRole("link", { name: "Tinjau di Bank Soal" }).click();

  // 3. Tayangkan lewat aksi massal.
  await page.getByLabel("Cari teks soal").fill(kode);
  await expect(page.getByText(`${kode} soal TWK`)).toBeVisible();
  await page.getByLabel("Pilih semua").check();
  await page.getByRole("button", { name: "Tayangkan" }).click();
  await expect(page.getByText("3 soal ditayangkan.")).toBeVisible();

  // 4. Susun paket.
  await page.goto("/admin/tryout?paket=baru");
  await page.getByLabel("Nama", { exact: true }).fill(namaPaket);
  await page.getByLabel("Versi Aturan CAT").selectOption({ label: namaAturan });
  for (const s of ["TWK", "TIU", "TKP"]) {
    await page.getByRole("region").or(page.locator("section")).filter({ has: page.getByRole("heading", { name: s, exact: true }) }).getByRole("button", { name: "Tambah Soal" }).click();
    const d = page.getByRole("dialog");
    await d.getByLabel("Cari soal").fill(kode);
    await d.getByText(`${kode} soal ${s}`).click();
    await d.getByRole("button", { name: /Tambahkan 1 Soal/ }).click();
    await expect(d).toBeHidden();
  }
  for (const s of ["TWK", "TIU", "TKP"]) await expect(page.getByText(`${s} 1/1 soal`)).toBeVisible();
  await page.getByRole("button", { name: "Tayangkan Paket" }).click();
  await expect(page).toHaveURL(/\/admin\/tryout$/);
  await expect(page.getByRole("link", { name: namaPaket })).toBeVisible();
  const [p] = await sql<{ status: string }>(`SELECT status FROM "PaketTryout" WHERE nama=$1`, [namaPaket]);
  expect(p.status).toBe("TAYANG");

  // 5. Paket tampil untuk peserta.
  const ctx = await browser.newContext();
  const peserta = await ctx.newPage();
  await masuk(peserta, "gratis@uji.local");
  await peserta.goto("/tryout?tab=gratis");
  await expect(peserta.getByRole("heading", { name: namaPaket })).toBeVisible();
  await expect(peserta.getByText("3 soal · 100 menit").first()).toBeVisible();
  await ctx.close();
});
