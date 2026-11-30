import { describe, expect, it } from "vitest";
import { hitungSkor, teksSelisih, type SoalNilai } from "@/lib/penilaian";

const aturan = { nilaiBenar: 5, nilaiSalah: 0, pgTwk: 65, pgTiu: 80, pgTkp: 166 };
const twk = (id: number, kunci = "A"): SoalNilai => ({ soalId: id, subtes: "TWK", kunci, bobot: null });
const tiu = (id: number, kunci = "B"): SoalNilai => ({ soalId: id, subtes: "TIU", kunci, bobot: null });
const tkp = (id: number): SoalNilai => ({ soalId: id, subtes: "TKP", kunci: null, bobot: { A: 1, B: 2, C: 3, D: 4, E: 5 } });

function paket() {
  const s: SoalNilai[] = [];
  for (let i = 1; i <= 30; i++) s.push(twk(i));
  for (let i = 31; i <= 65; i++) s.push(tiu(i));
  for (let i = 66; i <= 110; i++) s.push(tkp(i));
  return s;
}

describe("FR-TRY-008 Penilaian", () => {
  it("FR-TRY-008: TWK/TIU benar = nilai benar; salah atau kosong = nilai salah", () => {
    const j = new Map<number, string | null>([[1, "A"], [2, "C"], [31, "B"], [32, "A"]]);
    const h = hitungSkor([twk(1), twk(2), twk(3), tiu(31), tiu(32)], j, aturan);
    expect(h).toMatchObject({ skorTwk: 5, benarTwk: 1, salahTwk: 1, kosongTwk: 1, skorTiu: 5, benarTiu: 1, salahTiu: 1, kosongTiu: 0 });
  });

  it("FR-TRY-008: nilai salah diambil dari Aturan CAT (mis. −1)", () => {
    const h = hitungSkor([twk(1), twk(2), twk(3)], new Map([[1, "A"], [2, "B"]]), { ...aturan, nilaiBenar: 4, nilaiSalah: -1 });
    expect(h.skorTwk).toBe(4 - 1 - 1);
  });

  it("FR-TRY-008: TKP memakai bobot opsi 1–5; kosong bernilai 0", () => {
    const h = hitungSkor([tkp(1), tkp(2), tkp(3)], new Map([[1, "E"], [2, "B"]]), aturan);
    expect(h.skorTkp).toBe(7);
    expect(h.kosongTkp).toBe(1);
  });

  it("FR-TRY-008: skor total = jumlah ketiga subtes; nilai maksimal 550", () => {
    const s = paket();
    const j = new Map(s.map((x) => [x.soalId, x.subtes === "TKP" ? "E" : x.kunci]));
    const h = hitungSkor(s, j, aturan);
    expect([h.skorTwk, h.skorTiu, h.skorTkp, h.skorTotal]).toEqual([150, 175, 225, 550]);
    expect(h.memenuhiPg).toBe(true);
  });

  it("FR-TRY-008: Memenuhi Passing Grade hanya jika setiap subtes ≥ ambang (tepat sama = lulus)", () => {
    const s = paket();
    const j = new Map<number, string | null>();
    for (let i = 1; i <= 13; i++) j.set(i, "A"); // TWK 65
    for (let i = 31; i <= 46; i++) j.set(i, "B"); // TIU 80
    for (let i = 66; i <= 110; i++) j.set(i, i <= 101 ? "D" : "C"); // TKP 36×4 + 9×3 = 171
    const h = hitungSkor(s, j, aturan);
    expect([h.skorTwk, h.skorTiu, h.skorTkp]).toEqual([65, 80, 171]);
    expect(h.memenuhiPg).toBe(true);
    j.delete(46); // TIU 75
    expect(hitungSkor(s, j, aturan).memenuhiPg).toBe(false);
  });

  it("FR-TRY-008: satu subtes di bawah ambang → belum memenuhi walau total tinggi", () => {
    const s = paket();
    const j = new Map(s.map((x) => [x.soalId, x.subtes === "TKP" ? "A" : x.kunci]));
    const h = hitungSkor(s, j, aturan);
    expect(h.skorTotal).toBe(150 + 175 + 45);
    expect(h.memenuhiPg).toBe(false);
  });

  it("semua kosong", () => {
    const h = hitungSkor(paket(), new Map(), aturan);
    expect(h).toMatchObject({ skorTotal: 0, kosongTwk: 30, kosongTiu: 35, kosongTkp: 45, memenuhiPg: false });
  });

  it("FR-HSL-001: teks selisih terhadap passing grade", () => {
    expect(teksSelisih(77, 65)).toBe("+12 di atas passing grade");
    expect(teksSelisih(72, 80)).toBe("−8 di bawah passing grade");
    expect(teksSelisih(80, 80)).toBe("+0 di atas passing grade");
  });
});
