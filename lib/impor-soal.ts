import ExcelJS from "exceljs";
import { LABEL_OPSI, SUBTES, type SubtesT } from "@/lib/soal";

// FR-KON-002: kolom template impor soal.
export const KOLOM_IMPOR = [
  "Subtes", "Topik", "Soal",
  "Opsi A", "Opsi B", "Opsi C", "Opsi D", "Opsi E",
  "Kunci",
  "Bobot A", "Bobot B", "Bobot C", "Bobot D", "Bobot E",
  "Pembahasan",
] as const;

export const BATAS_IMPOR = { ukuranByte: 5 * 1024 * 1024, baris: 500 };
export const PESAN_BATAS_FILE = "File harus .xlsx, maksimal 5 MB dan 500 baris.";

export type BarisMentah = Record<(typeof KOLOM_IMPOR)[number], string>;
export type HasilBaris = {
  baris: number;
  mentah: BarisMentah;
  status: "Valid" | "Error";
  alasan: string[];
  data?: {
    subtes: SubtesT;
    topikId: string;
    soal: string;
    pembahasan: string;
    opsi: { label: string; teks: string; isKunci: boolean; bobot: number | null }[];
  };
};

/** Peta topik: subtes → (nama huruf kecil → id). */
export type PetaTopik = Record<SubtesT, Map<string, string>>;

export function validasiBaris(m: BarisMentah, nomor: number, topik: PetaTopik): HasilBaris {
  const alasan: string[] = [];
  const g = (k: keyof BarisMentah) => (m[k] ?? "").toString().trim();
  const subtes = g("Subtes").toUpperCase();
  const subtesValid = (SUBTES as readonly string[]).includes(subtes);

  if (!g("Subtes")) alasan.push(`Baris ${nomor}: Subtes wajib diisi`);
  else if (!subtesValid) alasan.push(`Baris ${nomor}: Subtes harus TWK, TIU, atau TKP`);
  if (!g("Topik")) alasan.push(`Baris ${nomor}: Topik wajib diisi`);
  if (!g("Soal")) alasan.push(`Baris ${nomor}: Soal wajib diisi`);
  for (const l of LABEL_OPSI) if (!g(`Opsi ${l}`)) alasan.push(`Baris ${nomor}: Opsi ${l} wajib diisi`);
  if (!g("Pembahasan")) alasan.push(`Baris ${nomor}: Pembahasan wajib diisi`);

  let topikId: string | undefined;
  if (subtesValid && g("Topik")) {
    topikId = topik[subtes as SubtesT].get(g("Topik").toLowerCase());
    if (!topikId) alasan.push(`Baris ${nomor}: Topik "${g("Topik")}" tidak ada di daftar topik ${subtes}`);
  }

  let kunci: string | null = null;
  let bobot: number[] = [];
  if (subtesValid && subtes !== "TKP") {
    kunci = g("Kunci").toUpperCase();
    if (!(LABEL_OPSI as readonly string[]).includes(kunci)) alasan.push(`Baris ${nomor}: Kunci harus A–E`);
  }
  if (subtes === "TKP") {
    bobot = LABEL_OPSI.map((l) => Number(g(`Bobot ${l}`)));
    const valid = bobot.every((b) => Number.isInteger(b) && b >= 1 && b <= 5) && new Set(bobot).size === 5;
    if (!valid) alasan.push(`Baris ${nomor}: Bobot A–E harus 5 angka berbeda dari 1 sampai 5`);
  }

  if (alasan.length > 0) return { baris: nomor, mentah: m, status: "Error", alasan };
  return {
    baris: nomor,
    mentah: m,
    status: "Valid",
    alasan: [],
    data: {
      subtes: subtes as SubtesT,
      topikId: topikId!,
      soal: g("Soal"),
      pembahasan: g("Pembahasan"),
      opsi: LABEL_OPSI.map((l, i) => ({
        label: l,
        teks: g(`Opsi ${l}`),
        isKunci: subtes !== "TKP" && kunci === l,
        bobot: subtes === "TKP" ? bobot[i] : null,
      })),
    },
  };
}

function teksSel(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if ("text" in v) return String(v.text);
    if ("result" in v) return String(v.result ?? "");
    if (v instanceof Date) return v.toISOString();
  }
  return String(v);
}

/** Baca lembar pertama .xlsx menjadi daftar baris berdasarkan judul kolom di baris 1. */
export async function bacaXlsx<K extends string>(buffer: ArrayBuffer | Buffer, kolom: readonly K[]): Promise<{ nomor: number; nilai: Record<K, string> }[]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as ArrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const judul = new Map<number, K>();
  ws.getRow(1).eachCell((c, i) => {
    const t = teksSel(c.value).trim();
    const k = kolom.find((x) => x.toLowerCase() === t.toLowerCase());
    if (k) judul.set(i, k);
  });
  const hasil: { nomor: number; nilai: Record<K, string> }[] = [];
  ws.eachRow({ includeEmpty: false }, (row, nomor) => {
    if (nomor === 1) return;
    const nilai = Object.fromEntries(kolom.map((k) => [k, ""])) as Record<K, string>;
    let ada = false;
    row.eachCell((c, i) => {
      const k = judul.get(i);
      if (k) {
        nilai[k] = teksSel(c.value);
        if (nilai[k].trim()) ada = true;
      }
    });
    if (ada) hasil.push({ nomor, nilai });
  });
  return hasil;
}

export async function buatXlsx(kolom: readonly string[], baris: string[][], namaLembar = "Data"): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(namaLembar);
  ws.addRow([...kolom]);
  ws.getRow(1).font = { bold: true };
  for (const b of baris) ws.addRow(b);
  ws.columns.forEach((c) => (c.width = 20));
  return Buffer.from(await wb.xlsx.writeBuffer());
}

export function templateSoal() {
  return buatXlsx(KOLOM_IMPOR, [
    ["TWK", "Pancasila", "Sila pertama Pancasila adalah…", "Ketuhanan Yang Maha Esa", "Kemanusiaan yang adil dan beradab", "Persatuan Indonesia", "Kerakyatan…", "Keadilan sosial…", "A", "", "", "", "", "", "Sila pertama berbunyi Ketuhanan Yang Maha Esa."],
    ["TKP", "Pelayanan Publik", "Seorang warga datang saat jam layanan hampir habis. Sikap Anda…", "Menolak", "Meminta datang besok", "Melayani dengan cepat", "Melayani sampai selesai", "Mengarahkan ke petugas lain", "", "1", "2", "4", "5", "3", "Melayani sampai selesai menunjukkan orientasi pelayanan."],
  ], "Soal");
}

export function fileBarisError(hasil: HasilBaris[]) {
  const err = hasil.filter((h) => h.status === "Error");
  return buatXlsx([...KOLOM_IMPOR, "Alasan"], err.map((h) => [...KOLOM_IMPOR.map((k) => h.mentah[k] ?? ""), h.alasan.join("; ")]), "Baris Error");
}
