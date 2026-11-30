import { dariWita, formatJam, formatTanggalPendek } from "@/lib/waktu";

// NFR-004 (usulan riset, Lampiran F no. 7). Konstanta agar mudah diganti.
export const JENDELA_NORMAL = { hari: ["Selasa", "Rabu"], mulaiJam: 2, selesaiJam: 4, maksMenit: 60, maksPerMinggu: 1 };
export const JENDELA_RAMADAN = { mulaiJam: 10, selesaiJam: 12 };
/** Masa beku SKD: 14 hari sebelum SKD sampai SKD selesai (19 Januari – 21 Februari 2027, WITA). */
export const MASA_BEKU = [{ mulai: dariWita(2027, 0, 19, 0, 0), selesai: dariWita(2027, 1, 21, 23, 59) }];

export const BANNER_SEBELUM_MS = 48 * 60 * 60 * 1000;

export function dalamMasaBeku(mulai: Date, durasiMenit: number) {
  const selesai = new Date(mulai.getTime() + durasiMenit * 60_000);
  return MASA_BEKU.some((b) => mulai <= b.selesai && selesai >= b.mulai);
}

export type JadwalPemeliharaan = { mulai: Date; durasiMenit: number; keterangan: string };

export function selesaiPemeliharaan(p: JadwalPemeliharaan) {
  return new Date(p.mulai.getTime() + p.durasiMenit * 60_000);
}

/** FR-KON-009: teks banner. */
export function teksBanner(p: JadwalPemeliharaan) {
  return `Pemeliharaan terjadwal ${formatTanggalPendek(p.mulai)}, ${formatJam(p.mulai)}–${formatJam(selesaiPemeliharaan(p))} WITA. ASN Keren tidak dapat diakses selama itu.`;
}

export function tampilkanBanner(p: JadwalPemeliharaan, sekarang = new Date()) {
  return p.mulai.getTime() - sekarang.getTime() <= BANNER_SEBELUM_MS && selesaiPemeliharaan(p) > sekarang;
}

/** FR-KON-009: tryout baru tidak boleh dimulai jika waktu selesainya melewati awal pemeliharaan. */
export function menghalangiMulai(p: JadwalPemeliharaan, durasiTryoutMenit: number, sekarang = new Date()) {
  const selesaiTryout = new Date(sekarang.getTime() + durasiTryoutMenit * 60_000);
  return selesaiTryout > p.mulai && sekarang < selesaiPemeliharaan(p);
}

export function teksHalangMulai(p: JadwalPemeliharaan) {
  return `Tryout baru dapat dimulai setelah pemeliharaan selesai pukul ${formatJam(selesaiPemeliharaan(p))} WITA.`;
}
