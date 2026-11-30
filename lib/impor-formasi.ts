import { buatXlsx } from "@/lib/impor-soal";

// FR-FRM-002: kolom template impor formasi.
export const KOLOM_FORMASI = [
  "Instansi", "Jabatan", "Jenjang", "Kualifikasi Pendidikan", "Provinsi", "Lokasi Penempatan", "Jenis Formasi", "Jumlah Kebutuhan",
] as const;
export type BarisFormasiMentah = Record<(typeof KOLOM_FORMASI)[number], string>;

export const JENJANG = ["SMA/SMK", "D3", "S1/D4", "S2"] as const;
export const BATAS_FORMASI_BYTE = 20 * 1024 * 1024;
export const PESAN_FILE_FORMASI = "File harus .xlsx, maksimal 20 MB.";

export type HasilBarisFormasi = {
  baris: number;
  mentah: BarisFormasiMentah;
  status: "Valid" | "Error";
  alasan: string[];
  data?: { instansi: string; jabatan: string; jenjang: string; kualifikasi: string; provinsi: string; lokasi: string; jenisFormasi: string; jumlah: number };
};

export function validasiBarisFormasi(m: BarisFormasiMentah, nomor: number): HasilBarisFormasi {
  const g = (k: keyof BarisFormasiMentah) => (m[k] ?? "").toString().trim();
  const alasan: string[] = [];
  for (const k of KOLOM_FORMASI) if (!g(k)) alasan.push(`Baris ${nomor}: ${k} wajib diisi`);
  const jenjang = JENJANG.find((j) => j.toLowerCase() === g("Jenjang").toLowerCase());
  if (g("Jenjang") && !jenjang) alasan.push(`Baris ${nomor}: Jenjang harus salah satu dari ${JENJANG.join(", ")}`);
  const jumlahTeks = g("Jumlah Kebutuhan");
  const jumlah = Number(jumlahTeks);
  if (jumlahTeks && !(/^\d+$/.test(jumlahTeks) && jumlah > 0)) alasan.push(`Baris ${nomor}: Jumlah Kebutuhan harus bilangan bulat lebih dari 0`);
  if (alasan.length) return { baris: nomor, mentah: m, status: "Error", alasan };
  return {
    baris: nomor,
    mentah: m,
    status: "Valid",
    alasan: [],
    data: {
      instansi: g("Instansi"),
      jabatan: g("Jabatan"),
      jenjang: jenjang!,
      kualifikasi: g("Kualifikasi Pendidikan"),
      provinsi: g("Provinsi"),
      lokasi: g("Lokasi Penempatan"),
      jenisFormasi: g("Jenis Formasi"),
      jumlah,
    },
  };
}

export function templateFormasi() {
  return buatXlsx(KOLOM_FORMASI, [["Kementerian Contoh", "Analis Kebijakan Ahli Pertama", "S1/D4", "S1 Ilmu Administrasi Negara", "DKI Jakarta", "Sekretariat Jenderal", "Umum", "3"]], "Formasi");
}

export function fileBarisErrorFormasi(hasil: HasilBarisFormasi[]) {
  return buatXlsx([...KOLOM_FORMASI, "Alasan"], hasil.filter((h) => h.status === "Error").map((h) => [...KOLOM_FORMASI.map((k) => h.mentah[k] ?? ""), h.alasan.join("; ")]), "Baris Error");
}
