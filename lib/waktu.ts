// Waktu disimpan UTC, ditampilkan WITA (CLAUDE.md §8 no. 10). WITA = UTC+8 tanpa DST.
export const ZONA = process.env.APP_TIMEZONE ?? "Asia/Makassar";
const OFFSET_WITA_MENIT = 8 * 60;

const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** Komponen tanggal kalender di WITA. */
export function tanggalWita(d: Date): { tahun: number; bulan: number; hari: number; jam: number; menit: number } {
  const w = new Date(d.getTime() + OFFSET_WITA_MENIT * 60_000);
  return {
    tahun: w.getUTCFullYear(),
    bulan: w.getUTCMonth(),
    hari: w.getUTCDate(),
    jam: w.getUTCHours(),
    menit: w.getUTCMinutes(),
  };
}

/** Instan UTC untuk tanggal & jam WITA tertentu. */
export function dariWita(tahun: number, bulan: number, hari: number, jam = 0, menit = 0): Date {
  return new Date(Date.UTC(tahun, bulan, hari, jam, menit) - OFFSET_WITA_MENIT * 60_000);
}

const dua = (n: number) => String(n).padStart(2, "0");

/** "5 Januari 2027" */
export function formatTanggal(d: Date): string {
  const t = tanggalWita(d);
  return `${t.hari} ${BULAN[t.bulan]} ${t.tahun}`;
}

/** "05-01-2027" (FR-AUT-010) */
export function formatTanggalAngka(d: Date): string {
  const t = tanggalWita(d);
  return `${dua(t.hari)}-${dua(t.bulan + 1)}-${t.tahun}`;
}

/** "5 Januari 2027, 14.05 WITA" */
export function formatTanggalJam(d: Date): string {
  const t = tanggalWita(d);
  return `${formatTanggal(d)}, ${dua(t.jam)}.${dua(t.menit)} WITA`;
}

/** "14.05" */
export function formatJam(d: Date): string {
  const t = tanggalWita(d);
  return `${dua(t.jam)}.${dua(t.menit)}`;
}

/** "5 Januari" */
export function formatTanggalPendek(d: Date): string {
  const t = tanggalWita(d);
  return `${t.hari} ${BULAN[t.bulan]}`;
}

/** Durasi detik → "1 jam 23 menit" / "45 menit 10 detik" */
export function formatDurasi(detik: number): string {
  const j = Math.floor(detik / 3600);
  const m = Math.floor((detik % 3600) / 60);
  const s = detik % 60;
  if (j > 0) return `${j} jam ${m} menit`;
  if (m > 0) return `${m} menit ${s} detik`;
  return `${s} detik`;
}

/** Sisa waktu milidetik → "HH:MM:SS" (FR-TRY-005) */
export function formatHitungMundur(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const j = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${dua(j)}:${dua(m)}:${dua(s)}`;
}

/** "Aktif 5 menit lalu" */
export function formatRelatif(d: Date, sekarang = new Date()): string {
  const detik = Math.max(0, Math.floor((sekarang.getTime() - d.getTime()) / 1000));
  if (detik < 60) return "baru saja";
  const menit = Math.floor(detik / 60);
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  return `${hari} hari lalu`;
}

// ───────────── Masa aktif Premium (RB-PKT-002, FR-PKT-005) ─────────────

/** Akhir masa aktif selalu pukul 23.59 WITA pada tanggal berakhirnya. */
export function akhirHariWita(tahun: number, bulan: number, hari: number): Date {
  return dariWita(tahun, bulan, hari, 23, 59);
}

function geserBulan(tahun: number, bulan: number, hari: number, delta: number) {
  const total = tahun * 12 + bulan + delta;
  const th = Math.floor(total / 12);
  const bl = ((total % 12) + 12) % 12;
  const hariMaks = new Date(Date.UTC(th, bl + 1, 0)).getUTCDate();
  return { tahun: th, bulan: bl, hari: Math.min(hari, hariMaks) };
}

export const MASA_AKTIF_BULAN = 12;

/**
 * Tanggal berakhir baru setelah klaim:
 * - belum Premium → 12 bulan dari sekarang;
 * - masih Premium → 12 bulan dari tanggal berakhir saat ini.
 */
export function hitungMasaAktifBaru(premiumSampai: Date | null, sekarang = new Date()): Date {
  const dasar = premiumSampai && premiumSampai.getTime() >= sekarang.getTime() ? premiumSampai : sekarang;
  const t = tanggalWita(dasar);
  const g = geserBulan(t.tahun, t.bulan, t.hari, MASA_AKTIF_BULAN);
  return akhirHariWita(g.tahun, g.bulan, g.hari);
}

/** Pembatalan klaim oleh Admin: masa aktif dikurangi 12 bulan (FR-PKT-007). */
export function kurangiMasaAktif(premiumSampai: Date): Date {
  const t = tanggalWita(premiumSampai);
  const g = geserBulan(t.tahun, t.bulan, t.hari, -MASA_AKTIF_BULAN);
  return akhirHariWita(g.tahun, g.bulan, g.hari);
}

export function isPremium(premiumSampai: Date | null | undefined, sekarang = new Date()): boolean {
  return Boolean(premiumSampai && premiumSampai.getTime() >= sekarang.getTime());
}

/** Sisa hari kalender WITA sampai tanggal berakhir (0 = hari ini). */
export function sisaHari(premiumSampai: Date, sekarang = new Date()): number {
  const a = tanggalWita(sekarang);
  const b = tanggalWita(premiumSampai);
  const ms = Date.UTC(b.tahun, b.bulan, b.hari) - Date.UTC(a.tahun, a.bulan, a.hari);
  return Math.round(ms / 86_400_000);
}
