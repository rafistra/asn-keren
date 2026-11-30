import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { masuk, sql, tautanEmailTerbaru } from "./bantu";

const email = `e2e-${Date.now()}@contoh.id`;
const sandi = "rahasia123";
let sesiId = "";

test.describe.serial("Alur peserta", () => {
  // Alur inti 1 (CLAUDE.md §9).
  test("FR-AUT-002/003, FR-TRY, FR-HSL-003: daftar → verifikasi email → tryout gratis → hasil → pembahasan terkunci", async ({ page }) => {
    await page.goto("/daftar");
    const daftar = page.getByRole("button", { name: "Daftar", exact: true });
    await page.getByLabel("Nama Lengkap").fill("Uji Coba Peserta");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Kata Sandi", { exact: true }).fill("pendek");
    await page.getByLabel("Email").click();
    await expect(page.getByText("Minimal 8 karakter, memuat huruf dan angka")).toBeVisible();
    await expect(daftar).toBeDisabled();
    await page.getByLabel("Kata Sandi", { exact: true }).fill(sandi);
    await expect(daftar).toBeDisabled();
    await page.getByLabel(/Saya menyetujui/).check();
    await expect(daftar).toBeEnabled();
    await daftar.click();
    await expect(page).toHaveURL(/\/verifikasi-email$/);
    await expect(page.getByRole("heading", { name: "Periksa Email Anda" })).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();

    // Akun belum terverifikasi tidak bisa memulai tryout (RB-AUT-002).
    await page.goto("/tryout?tab=gratis");
    await page.getByRole("link", { name: "Mulai" }).first().click();
    await expect(page.getByText("Verifikasi email Anda untuk melanjutkan.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Mulai Tryout" })).toHaveCount(0);

    const tautan = await tautanEmailTerbaru(email, "Verifikasi email akun ASN Keren Anda");
    await page.goto(tautan);
    await expect(page).toHaveURL(/\/dasbor$/);
    await expect(page.getByText("Email berhasil diverifikasi.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Halo, Uji" })).toBeVisible();

    // Tautan verifikasi hanya bisa dipakai sekali.
    await page.goto(tautan);
    await expect(page).toHaveURL(/\/dasbor$/);

    await page.goto("/tryout?tab=gratis");
    await page.getByRole("link", { name: "Mulai" }).first().click();
    await page.getByLabel("Saya sudah membaca petunjuk").check();
    await page.getByRole("button", { name: "Mulai Tryout" }).click();
    await expect(page.getByText("Soal nomor 1")).toBeVisible();
    await page.keyboard.press("a");
    await page.getByRole("button", { name: "Akhiri Tes" }).first().click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Akhiri Tes" }).click();
    await expect(page).toHaveURL(/\/hasil\/[^/?]+$/);
    sesiId = page.url().split("/hasil/")[1];
    await expect(page.getByText("Belum Memenuhi Passing Grade")).toBeVisible();
    await expect(page.getByText(/Peringkat \d+ dari \d+ peserta/)).toBeVisible();

    await page.getByRole("link", { name: "Lihat Pembahasan" }).click();
    await expect(page).toHaveURL(/\/pembahasan$/);
    // Soal 1–3 adalah Contoh Pembahasan pada seed uji; soal 4 terkunci untuk Peserta Gratis.
    await expect(page.getByText("Contoh Pembahasan", { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: /^Soal 4,/ }).click();
    await expect(page.getByText("Pembahasan lengkap tersedia di Paket Premium.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Buka Paket Premium" })).toBeVisible();
  });

  // Alur inti 2 (CLAUDE.md §9).
  test("FR-PKT-003/004, FR-HSL-002: webhook → klaim nomor transaksi → Premium aktif → pembahasan lengkap terbuka", async ({ page, request }) => {
    const refId = `LYNK-E2E${Date.now()}`;
    const messageId = `msg-${refId}`;
    const body = { data: { message_action: "SUCCESS", message_data: { refId, totals: { grandTotal: 50000 } }, message_id: messageId } };
    const sig = createHash("sha256").update(`50000${refId}${messageId}kunci-uji`).digest("hex");
    expect((await request.post("/api/webhooks/lynk", { data: body, headers: { "X-Lynk-Signature": "salah" } })).status()).toBe(401);
    expect((await request.post("/api/webhooks/lynk", { data: body, headers: { "X-Lynk-Signature": sig } })).status()).toBe(200);
    // Webhook tidak mengaktifkan Premium secara langsung (RB-PKT-003).
    const [u] = await sql<{ premiumSampai: Date | null }>(`SELECT "premiumSampai" FROM "user" WHERE email=$1`, [email]);
    expect(u.premiumSampai).toBeNull();

    await masuk(page, email, sandi);
    await page.goto("/paket/klaim");
    const tombol = page.getByRole("button", { name: "Klaim Paket" });
    await expect(tombol).toBeDisabled();
    await page.getByLabel("Nomor Transaksi").fill("TIDAK-ADA");
    await tombol.click();
    await expect(page.getByText("Nomor transaksi belum kami terima. Jika Anda baru saja membayar, tunggu 5 menit lalu coba lagi.")).toBeVisible();
    await page.getByLabel("Nomor Transaksi").fill(`  ${refId}  `);
    await tombol.click();
    await expect(page).toHaveURL(/\/dasbor$/);
    await expect(page.getByText(/^Paket Premium aktif s\.d\. \d{1,2} \w+ \d{4}\.$/)).toBeVisible();
    await expect(page.getByText(/^Premium aktif s\.d\./)).toBeVisible();

    await page.goto(`/hasil/${sesiId}/pembahasan`);
    await page.getByRole("button", { name: /^Soal 4,/ }).click();
    await expect(page.getByRole("heading", { name: "Pembahasan", exact: true })).toBeVisible();
    await expect(page.getByText("Pembahasan lengkap tersedia di Paket Premium.")).toHaveCount(0);
    await expect(page.getByText("Kunci jawaban")).toBeVisible();
  });
});
