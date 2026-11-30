import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { aturUlangTransport, kirimEmail, prosesAntreanEmail } from "@/lib/email";
import { buatPaketUji } from "@/prisma/data-uji";
import { mulaiSesi } from "@/server/try/layanan";
import { tugasHarian, tugasPerMenit } from "@/server/tugas";
import { buatPeserta, kosongkanDb } from "./bantu";

beforeEach(kosongkanDb);
afterEach(() => {
  process.env.SMTP_PORT = "1025";
  aturUlangTransport();
});

const pesan = { kepada: "a@contoh.id", subjek: "Uji", html: "<p>x</p>", teks: "x" };

describe("Worker: percobaan ulang email (Lampiran C)", () => {
  it("gagal kirim → antre; dicoba ulang 3 kali dengan jeda 1, 5, 15 menit; lalu dicatat GAGAL", async () => {
    process.env.SMTP_PORT = "1"; // port tertutup → kirim gagal
    aturUlangTransport();
    expect(await kirimEmail(pesan)).toBe(false);
    let e = await db.emailKeluar.findFirstOrThrow();
    expect(e).toMatchObject({ status: "MENUNGGU", percobaan: 1 });
    const t0 = e.berikutnya.getTime();
    expect(Math.round((t0 - e.createdAt.getTime()) / 60_000)).toBe(1);

    await prosesAntreanEmail(new Date(t0));
    e = await db.emailKeluar.findFirstOrThrow();
    expect(e.percobaan).toBe(2);
    expect(Math.round((e.berikutnya.getTime() - t0) / 60_000)).toBe(5);

    const t1 = e.berikutnya.getTime();
    await prosesAntreanEmail(new Date(t1));
    e = await db.emailKeluar.findFirstOrThrow();
    expect(e.percobaan).toBe(3);
    expect(Math.round((e.berikutnya.getTime() - t1) / 60_000)).toBe(15);

    await prosesAntreanEmail(new Date(e.berikutnya.getTime()));
    e = await db.emailKeluar.findFirstOrThrow();
    expect(e).toMatchObject({ status: "GAGAL", percobaan: 4 });
  });

  it("percobaan ulang berhasil saat SMTP kembali normal (Mailpit)", async () => {
    await db.emailKeluar.create({ data: { ...pesan, percobaan: 1, berikutnya: new Date(Date.now() - 1000) } });
    await prosesAntreanEmail();
    expect((await db.emailKeluar.findFirstOrThrow()).status).toBe("TERKIRIM");
  });
});

describe("Worker: tugas terjadwal", () => {
  it("tugas per menit menutup sesi yang kedaluwarsa", async () => {
    const paket = await buatPaketUji(db, "P", "GRATIS");
    const { user } = await buatPeserta();
    await mulaiSesi(user, paket.id, new Date(Date.now() - 101 * 60_000));
    expect((await tugasPerMenit()).ditutup).toBe(1);
  });
  it("tugas harian membersihkan percobaan dan token kedaluwarsa", async () => {
    await db.percobaan.create({ data: { jenis: "MASUK", kunci: "x", berhasil: false, waktu: new Date(Date.now() - 3 * 86_400_000) } });
    await db.verification.create({ data: { id: "v1", identifier: "x", value: "y", expiresAt: new Date(Date.now() - 1000) } });
    const r = await tugasHarian();
    expect(r.dibersihkan).toBe(2);
  });
});
