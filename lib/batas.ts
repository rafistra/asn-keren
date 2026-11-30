import { db } from "@/lib/db";
import type { JenisPercobaan } from "@/lib/generated/prisma/enums";

// Batas percobaan (CLAUDE.md §10).
export const BATAS = {
  MASUK: { maks: 5, jendelaMs: 15 * 60_000, hitung: "gagal" },
  KLAIM: { maks: 5, jendelaMs: 60 * 60_000, hitung: "gagal" },
  KIRIM_VERIFIKASI: { maks: 5, jendelaMs: 60 * 60_000, hitung: "semua" },
} as const satisfies Record<JenisPercobaan, { maks: number; jendelaMs: number; hitung: "gagal" | "semua" }>;

export async function terkenaBatas(jenis: JenisPercobaan, kunci: string, sekarang = new Date()) {
  const b = BATAS[jenis];
  const jumlah = await db.percobaan.count({
    where: {
      jenis,
      kunci: kunci.toLowerCase(),
      waktu: { gte: new Date(sekarang.getTime() - b.jendelaMs) },
      ...(b.hitung === "gagal" ? { berhasil: false } : {}),
    },
  });
  return jumlah >= b.maks;
}

export async function catatPercobaan(jenis: JenisPercobaan, kunci: string, berhasil: boolean) {
  await db.percobaan.create({ data: { jenis, kunci: kunci.toLowerCase(), berhasil } });
}
