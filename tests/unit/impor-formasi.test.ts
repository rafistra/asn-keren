import { describe, expect, it } from "vitest";
import { validasiBarisFormasi, type BarisFormasiMentah } from "@/lib/impor-formasi";

const b = (x: Partial<BarisFormasiMentah> = {}): BarisFormasiMentah => ({
  Instansi: "Kementerian A", Jabatan: "Analis", Jenjang: "S1/D4", "Kualifikasi Pendidikan": "S1 Hukum",
  Provinsi: "Bali", "Lokasi Penempatan": "Denpasar", "Jenis Formasi": "Umum", "Jumlah Kebutuhan": "2", ...x,
});

describe("FR-FRM-002 validasi impor formasi", () => {
  it("baris valid", () => {
    expect(validasiBarisFormasi(b({ Jenjang: "s1/d4" }), 2)).toMatchObject({ status: "Valid", data: { jenjang: "S1/D4", jumlah: 2 } });
  });
  it("kolom wajib, jenjang dari daftar valid, jumlah bilangan bulat > 0", () => {
    expect(validasiBarisFormasi(b({ Jabatan: "" }), 3).alasan).toEqual(["Baris 3: Jabatan wajib diisi"]);
    expect(validasiBarisFormasi(b({ Jenjang: "S3" }), 4).alasan).toEqual(["Baris 4: Jenjang harus salah satu dari SMA/SMK, D3, S1/D4, S2"]);
    for (const j of ["0", "-1", "2.5", "dua"]) expect(validasiBarisFormasi(b({ "Jumlah Kebutuhan": j }), 5).status).toBe("Error");
  });
});
