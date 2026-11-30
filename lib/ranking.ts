// Ranking per paket (FR-HSL-004, RB-HSL-001/002).

export type BarisRanking = {
  sesiId: string;
  userId: string;
  nama: string;
  skorTotal: number;
  skorTwk: number;
  skorTiu: number;
  skorTkp: number;
  memenuhiPg: boolean;
  ditutupAt: Date;
};

/** Urutan: total ↓, TKP ↓, TIU ↓, TWK ↓, waktu selesai paling awal. */
export function bandingkanRanking(a: BarisRanking, b: BarisRanking) {
  return (
    b.skorTotal - a.skorTotal ||
    b.skorTkp - a.skorTkp ||
    b.skorTiu - a.skorTiu ||
    b.skorTwk - a.skorTwk ||
    a.ditutupAt.getTime() - b.ditutupAt.getTime()
  );
}

export function urutkanRanking<T extends BarisRanking>(baris: T[]): (T & { peringkat: number })[] {
  return [...baris].sort(bandingkanRanking).map((b, i) => ({ ...b, peringkat: i + 1 }));
}

/** Nama disamarkan menjadi nama depan + inisial: "Rafi Fadhil" → "Rafi F." (RB-HSL-002). */
export function samarkanNama(nama: string) {
  const kata = nama.trim().split(/\s+/).filter(Boolean);
  if (kata.length === 0) return "Peserta";
  if (kata.length === 1) return kata[0];
  return `${kata[0]} ${kata[1].charAt(0).toUpperCase()}.`;
}

export const BATAS_TABEL_RANKING = 100;
