import { describe, expect, it } from "vitest";
import { bolehAkses, peranDari } from "@/lib/akses";

const sekarang = new Date("2027-01-01T00:00:00Z");
const grt = { role: "PESERTA", premiumSampai: null };
const prm = { role: "PESERTA", premiumSampai: new Date("2027-06-01T00:00:00Z") };
const kedaluwarsa = { role: "PESERTA", premiumSampai: new Date("2026-12-31T00:00:00Z") };
const adm = { role: "ADMIN", premiumSampai: null };

describe("bolehAkses (PRD §1.4)", () => {
  it("Publik terbuka untuk semua", () => {
    expect(bolehAkses(null, "PUBLIK", { sekarang })).toBe(true);
  });
  it("Peserta untuk GRT dan PRM saja", () => {
    expect(bolehAkses(null, "PESERTA", { sekarang })).toBe(false);
    expect(bolehAkses(grt, "PESERTA", { sekarang })).toBe(true);
    expect(bolehAkses(prm, "PESERTA", { sekarang })).toBe(true);
  });
  it("Premium hanya PRM aktif (premiumSampai >= sekarang)", () => {
    expect(bolehAkses(grt, "PREMIUM", { sekarang })).toBe(false);
    expect(bolehAkses(prm, "PREMIUM", { sekarang })).toBe(true);
    expect(bolehAkses(kedaluwarsa, "PREMIUM", { sekarang })).toBe(false);
  });
  it("FR-HSL-003: Contoh Pembahasan terbuka untuk GRT", () => {
    expect(bolehAkses(grt, "PREMIUM", { contohPembahasan: true, sekarang })).toBe(true);
    expect(bolehAkses(null, "PREMIUM", { contohPembahasan: true, sekarang })).toBe(false);
  });
  it("Draf hanya Admin", () => {
    expect(bolehAkses(prm, "DRAF", { sekarang })).toBe(false);
    expect(bolehAkses(adm, "DRAF", { sekarang })).toBe(true);
  });
  it("akun nonaktif diperlakukan sebagai Pengunjung", () => {
    expect(peranDari({ ...prm, status: "NONAKTIF" }, sekarang)).toBe("PUB");
  });
});
