import { describe, expect, it } from "vitest";
import { bacaXlsx, buatXlsx, fileBarisError, KOLOM_IMPOR, templateSoal, validasiBaris, type BarisMentah, type PetaTopik } from "@/lib/impor-soal";
import { skemaSoal } from "@/lib/soal";

const topik: PetaTopik = {
  TWK: new Map([["pancasila", "t-pancasila"]]),
  TIU: new Map([["numerik", "t-numerik"]]),
  TKP: new Map([["pelayanan publik", "t-pp"]]),
};

const baris = (b: Partial<BarisMentah>): BarisMentah => ({
  Subtes: "TWK", Topik: "Pancasila", Soal: "Soal?",
  "Opsi A": "a", "Opsi B": "b", "Opsi C": "c", "Opsi D": "d", "Opsi E": "e",
  Kunci: "B", "Bobot A": "", "Bobot B": "", "Bobot C": "", "Bobot D": "", "Bobot E": "",
  Pembahasan: "Karena…",
  ...b,
});

describe("FR-KON-002 validasi impor Excel", () => {
  it("FR-KON-002: baris TWK/TIU valid dengan kunci A–E", () => {
    const h = validasiBaris(baris({}), 2, topik);
    expect(h.status).toBe("Valid");
    expect(h.data?.opsi.find((o) => o.isKunci)?.label).toBe("B");
    expect(h.data?.topikId).toBe("t-pancasila");
  });
  it("FR-KON-002: Kunci di luar A–E → \"Baris 14: Kunci harus A–E\"", () => {
    const h = validasiBaris(baris({ Kunci: "F" }), 14, topik);
    expect(h.status).toBe("Error");
    expect(h.alasan).toContain("Baris 14: Kunci harus A–E");
  });
  it("FR-KON-002: kolom wajib kosong dan subtes tidak valid", () => {
    expect(validasiBaris(baris({ Soal: " " }), 3, topik).alasan).toContain("Baris 3: Soal wajib diisi");
    expect(validasiBaris(baris({ "Opsi C": "" }), 3, topik).alasan).toContain("Baris 3: Opsi C wajib diisi");
    expect(validasiBaris(baris({ Subtes: "SKB" }), 3, topik).alasan).toContain("Baris 3: Subtes harus TWK, TIU, atau TKP");
  });
  it("FR-KON-002: Topik harus ada di daftar topik subtes itu", () => {
    const h = validasiBaris(baris({ Subtes: "TIU", Topik: "Pancasila" }), 5, topik);
    expect(h.alasan[0]).toBe('Baris 5: Topik "Pancasila" tidak ada di daftar topik TIU');
  });
  it("FR-KON-002: TKP wajib 5 bobot berbeda 1–5, kunci diabaikan", () => {
    const ok = validasiBaris(baris({ Subtes: "TKP", Topik: "Pelayanan Publik", Kunci: "", "Bobot A": "3", "Bobot B": "5", "Bobot C": "1", "Bobot D": "2", "Bobot E": "4" }), 6, topik);
    expect(ok.status).toBe("Valid");
    expect(ok.data?.opsi.map((o) => o.bobot)).toEqual([3, 5, 1, 2, 4]);
    expect(ok.data?.opsi.every((o) => !o.isKunci)).toBe(true);
    const dup = validasiBaris(baris({ Subtes: "TKP", Topik: "Pelayanan Publik", "Bobot A": "3", "Bobot B": "3", "Bobot C": "1", "Bobot D": "2", "Bobot E": "4" }), 7, topik);
    expect(dup.alasan).toContain("Baris 7: Bobot A–E harus 5 angka berbeda dari 1 sampai 5");
  });
  it("FR-KON-002: template berkolom sesuai AC dan bisa dibaca ulang", async () => {
    const buf = await templateSoal();
    const rows = await bacaXlsx(buf, KOLOM_IMPOR);
    expect(rows).toHaveLength(2);
    expect(rows[0].nomor).toBe(2);
    expect(validasiBaris(rows[0].nilai, rows[0].nomor, topik).status).toBe("Valid");
    expect(validasiBaris(rows[1].nilai, rows[1].nomor, topik).status).toBe("Valid");
  });
  it("FR-KON-002: baris error bisa diunduh sebagai .xlsx dengan kolom Alasan", async () => {
    const h = [validasiBaris(baris({ Kunci: "Z" }), 2, topik), validasiBaris(baris({}), 3, topik)];
    const buf = await fileBarisError(h);
    const rows = await bacaXlsx(buf, [...KOLOM_IMPOR, "Alasan"] as const);
    expect(rows).toHaveLength(1);
    expect(rows[0].nilai.Alasan).toBe("Baris 2: Kunci harus A–E");
  });
  it("baris kosong di tengah file dilewati", async () => {
    const buf = await buatXlsx(KOLOM_IMPOR, [Object.values(baris({})), [], Object.values(baris({}))]);
    expect((await bacaXlsx(buf, KOLOM_IMPOR)).map((r) => r.nomor)).toEqual([2, 4]);
  });
});

describe("FR-KON-004 validasi struktur soal", () => {
  const opsi = (f: (l: string, i: number) => object) => ["A", "B", "C", "D", "E"].map((l, i) => ({ label: l, teks: `opsi ${l}`, ...f(l, i) }));
  it("TWK/TIU: tepat satu kunci", () => {
    expect(skemaSoal.safeParse({ subtes: "TWK", topikId: "x", teks: "", pembahasan: "", opsi: opsi((l) => ({ isKunci: l === "A" })) }).success).toBe(true);
    expect(skemaSoal.safeParse({ subtes: "TIU", topikId: "x", teks: "", pembahasan: "", opsi: opsi(() => ({ isKunci: false })) }).success).toBe(false);
    expect(skemaSoal.safeParse({ subtes: "TIU", topikId: "x", teks: "", pembahasan: "", opsi: opsi(() => ({ isKunci: true })) }).success).toBe(false);
  });
  it("TKP: setiap bobot 1–5 dipakai tepat sekali", () => {
    expect(skemaSoal.safeParse({ subtes: "TKP", topikId: "x", teks: "", pembahasan: "", opsi: opsi((_, i) => ({ bobot: i + 1 })) }).success).toBe(true);
    expect(skemaSoal.safeParse({ subtes: "TKP", topikId: "x", teks: "", pembahasan: "", opsi: opsi(() => ({ bobot: 3 })) }).success).toBe(false);
  });
  it("teks opsi wajib", () => {
    const o = opsi((l) => ({ isKunci: l === "A" }));
    o[2].teks = " ";
    expect(skemaSoal.safeParse({ subtes: "TWK", topikId: "x", teks: "", pembahasan: "", opsi: o }).success).toBe(false);
  });
});
