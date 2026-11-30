import { describe, expect, it } from "vitest";
import {
  dariWita,
  formatHitungMundur,
  formatTanggal,
  formatTanggalAngka,
  hitungMasaAktifBaru,
  isPremium,
  kurangiMasaAktif,
  sisaHari,
} from "@/lib/waktu";

describe("masa aktif Premium", () => {
  it("RB-PKT-002: GRT → 12 bulan dari saat klaim, berakhir 23.59 WITA", () => {
    const sekarang = dariWita(2026, 11, 1, 10, 0); // 1 Des 2026 10.00 WITA
    const sampai = hitungMasaAktifBaru(null, sekarang);
    expect(sampai.toISOString()).toBe(dariWita(2027, 11, 1, 23, 59).toISOString());
    expect(sampai.toISOString()).toBe("2027-12-01T15:59:00.000Z");
  });

  it("RB-PKT-002: PRM → diperpanjang 12 bulan dari tanggal berakhir saat ini", () => {
    const sekarang = dariWita(2026, 11, 1, 10, 0);
    const lama = dariWita(2027, 2, 15, 23, 59);
    expect(hitungMasaAktifBaru(lama, sekarang).toISOString()).toBe(dariWita(2028, 2, 15, 23, 59).toISOString());
  });

  it("masa aktif yang sudah lewat dihitung dari sekarang", () => {
    const sekarang = dariWita(2026, 11, 1, 10, 0);
    const lewat = dariWita(2026, 5, 1, 23, 59);
    expect(hitungMasaAktifBaru(lewat, sekarang).toISOString()).toBe(dariWita(2027, 11, 1, 23, 59).toISOString());
  });

  it("29 Februari + 12 bulan menjadi 28 Februari", () => {
    const sekarang = dariWita(2028, 1, 29, 9, 0);
    expect(hitungMasaAktifBaru(null, sekarang).toISOString()).toBe(dariWita(2029, 1, 28, 23, 59).toISOString());
  });

  it("tanggal WITA dipakai, bukan tanggal UTC (klaim 00.30 WITA)", () => {
    const sekarang = dariWita(2026, 11, 2, 0, 30); // masih 1 Des UTC
    expect(hitungMasaAktifBaru(null, sekarang).toISOString()).toBe(dariWita(2027, 11, 2, 23, 59).toISOString());
  });

  it("FR-PKT-007: pembatalan klaim mengurangi 12 bulan", () => {
    expect(kurangiMasaAktif(dariWita(2028, 2, 15, 23, 59)).toISOString()).toBe(dariWita(2027, 2, 15, 23, 59).toISOString());
  });

  it("FR-PKT-005: Premium aktif sampai 23.59 WITA tanggal berakhir, lalu kembali GRT", () => {
    const sampai = dariWita(2027, 0, 10, 23, 59);
    expect(isPremium(sampai, dariWita(2027, 0, 10, 23, 58))).toBe(true);
    expect(isPremium(sampai, dariWita(2027, 0, 10, 23, 59))).toBe(true);
    expect(isPremium(sampai, dariWita(2027, 0, 11, 0, 0))).toBe(false);
    expect(isPremium(null)).toBe(false);
  });

  it("sisa hari dihitung per tanggal WITA", () => {
    const sampai = dariWita(2027, 0, 10, 23, 59);
    expect(sisaHari(sampai, dariWita(2027, 0, 3, 8, 0))).toBe(7);
    expect(sisaHari(sampai, dariWita(2027, 0, 9, 23, 0))).toBe(1);
  });
});

describe("format waktu", () => {
  it("menampilkan tanggal dalam WITA", () => {
    const d = new Date("2027-01-04T17:00:00Z"); // 5 Jan 01.00 WITA
    expect(formatTanggal(d)).toBe("5 Januari 2027");
    expect(formatTanggalAngka(d)).toBe("05-01-2027");
  });
  it("FR-TRY-005: hitung mundur HH:MM:SS", () => {
    expect(formatHitungMundur(100 * 60 * 1000)).toBe("01:40:00");
    expect(formatHitungMundur(5 * 60 * 1000 - 1)).toBe("00:05:00");
    expect(formatHitungMundur(-10)).toBe("00:00:00");
  });
});
