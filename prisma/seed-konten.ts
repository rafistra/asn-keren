import type { Db } from "../lib/db";

// FR-KON-006: nilai awal sesuai KepmenPANRB 674/2026 untuk kebutuhan umum.
export const ATURAN_SKD_2026 = {
  nama: "SKD 2026",
  dasarKetentuan: "KepmenPANRB 674/2026",
  jumlahTwk: 30,
  jumlahTiu: 35,
  jumlahTkp: 45,
  durasiMenit: 100,
  nilaiBenar: 5,
  nilaiSalah: 0,
  pgTwk: 65,
  pgTiu: 80,
  pgTkp: 166,
};

// FR-KON-008: topik awal.
export const TOPIK_AWAL = {
  TWK: ["Pancasila", "UUD 1945", "NKRI", "Bhinneka Tunggal Ika", "Nasionalisme", "Integritas", "Bela Negara", "Bahasa Indonesia"],
  TIU: ["Verbal", "Numerik", "Figural"],
  TKP: ["Pelayanan Publik", "Jejaring Kerja", "Sosial Budaya", "Teknologi Informasi dan Komunikasi", "Profesionalisme", "Antiradikalisme"],
} as const;

// FR-PKT-008: nilai awal pengaturan paket. URL produk diganti Admin setelah produk Lynk.id dibuat.
export const PENGATURAN_AWAL = { harga: 50000, urlProdukLynk: "https://lynk.id/asnkeren" };

export async function seedKonten(db: Db) {
  await db.pengaturanPaket.upsert({ where: { id: 1 }, create: { id: 1, ...PENGATURAN_AWAL }, update: {} });
  if ((await db.aturanCat.count()) === 0) {
    await db.aturanCat.create({ data: { ...ATURAN_SKD_2026, aktif: true } });
  }
  for (const [subtes, daftar] of Object.entries(TOPIK_AWAL) as [keyof typeof TOPIK_AWAL, readonly string[]][]) {
    for (const nama of daftar) {
      await db.topik.upsert({ where: { subtes_nama: { subtes, nama } }, create: { subtes, nama }, update: {} });
    }
  }
}
