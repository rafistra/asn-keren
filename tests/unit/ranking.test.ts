import { describe, expect, it } from "vitest";
import { samarkanNama, urutkanRanking, type BarisRanking } from "@/lib/ranking";

const b = (id: string, total: number, tkp: number, tiu: number, twk: number, menit: number): BarisRanking => ({
  sesiId: id, userId: id, nama: id, skorTotal: total, skorTkp: tkp, skorTiu: tiu, skorTwk: twk, memenuhiPg: true,
  ditutupAt: new Date(Date.UTC(2027, 0, 1, 0, menit)),
});

describe("FR-HSL-004 ranking", () => {
  it("urut skor total menurun", () => {
    expect(urutkanRanking([b("a", 300, 150, 80, 70, 0), b("b", 400, 160, 120, 120, 0)]).map((x) => x.sesiId)).toEqual(["b", "a"]);
  });
  it("pemecah nilai sama: TKP → TIU → TWK → waktu selesai paling awal", () => {
    const r = urutkanRanking([
      b("waktu-lambat", 400, 170, 120, 110, 30),
      b("tiu-rendah", 400, 170, 110, 120, 0),
      b("tkp-tinggi", 400, 180, 110, 110, 50),
      b("waktu-cepat", 400, 170, 120, 110, 10),
      b("twk-rendah", 400, 170, 125, 105, 0),
    ]);
    expect(r.map((x) => x.sesiId)).toEqual(["tkp-tinggi", "twk-rendah", "waktu-cepat", "waktu-lambat", "tiu-rendah"]);
    expect(r.map((x) => x.peringkat)).toEqual([1, 2, 3, 4, 5]);
  });
  it("RB-HSL-002: nama disamarkan menjadi nama depan dan inisial", () => {
    expect(samarkanNama("Rafi Fadhil")).toBe("Rafi F.");
    expect(samarkanNama("  dinda   lestari putri ")).toBe("dinda L.");
    expect(samarkanNama("Peserta")).toBe("Peserta");
    expect(samarkanNama("")).toBe("Peserta");
  });
});
