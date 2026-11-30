// Penilaian SKD (FR-TRY-008). Hanya dijalankan di server; hasilnya disimpan sekali saat sesi ditutup.
import type { SubtesT } from "@/lib/soal";

export type SoalNilai = {
  soalId: number;
  subtes: SubtesT;
  /** Label kunci untuk TWK/TIU. */
  kunci: string | null;
  /** Bobot per label untuk TKP. */
  bobot: Record<string, number> | null;
};

export type AturanNilai = { nilaiBenar: number; nilaiSalah: number; pgTwk: number; pgTiu: number; pgTkp: number };

export type HasilSkor = {
  skorTwk: number;
  skorTiu: number;
  skorTkp: number;
  skorTotal: number;
  memenuhiPg: boolean;
  benarTwk: number;
  salahTwk: number;
  kosongTwk: number;
  benarTiu: number;
  salahTiu: number;
  kosongTiu: number;
  kosongTkp: number;
};

export function hitungSkor(soal: SoalNilai[], jawaban: Map<number, string | null>, aturan: AturanNilai): HasilSkor {
  const h: HasilSkor = {
    skorTwk: 0, skorTiu: 0, skorTkp: 0, skorTotal: 0, memenuhiPg: false,
    benarTwk: 0, salahTwk: 0, kosongTwk: 0, benarTiu: 0, salahTiu: 0, kosongTiu: 0, kosongTkp: 0,
  };
  for (const s of soal) {
    const j = jawaban.get(s.soalId) ?? null;
    if (s.subtes === "TKP") {
      if (j === null) h.kosongTkp += 1;
      else h.skorTkp += s.bobot?.[j] ?? 0;
      continue;
    }
    const k = s.subtes === "TWK" ? "Twk" : "Tiu";
    if (j === null) {
      h[`kosong${k}`] += 1;
      h[`skor${k}`] += aturan.nilaiSalah;
    } else if (j === s.kunci) {
      h[`benar${k}`] += 1;
      h[`skor${k}`] += aturan.nilaiBenar;
    } else {
      h[`salah${k}`] += 1;
      h[`skor${k}`] += aturan.nilaiSalah;
    }
  }
  h.skorTotal = h.skorTwk + h.skorTiu + h.skorTkp;
  // Memenuhi passing grade hanya jika SETIAP subtes ≥ ambang batasnya.
  h.memenuhiPg = h.skorTwk >= aturan.pgTwk && h.skorTiu >= aturan.pgTiu && h.skorTkp >= aturan.pgTkp;
  return h;
}

/** Selisih terhadap passing grade: "+12 di atas passing grade" / "−8 di bawah passing grade" (FR-HSL-001). */
export function teksSelisih(skor: number, pg: number) {
  const d = skor - pg;
  return d >= 0 ? `+${d} di atas passing grade` : `−${Math.abs(d)} di bawah passing grade`;
}
