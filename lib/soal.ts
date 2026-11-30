import { z } from "zod";

export const LABEL_OPSI = ["A", "B", "C", "D", "E"] as const;
export type LabelOpsi = (typeof LABEL_OPSI)[number];
export const SUBTES = ["TWK", "TIU", "TKP"] as const;
export type SubtesT = (typeof SUBTES)[number];

const skemaOpsi = z.object({
  label: z.enum(LABEL_OPSI),
  teks: z.string().trim().min(1, "Teks opsi wajib diisi."),
  gambar: z.string().nullable().optional(),
  isKunci: z.boolean().optional(),
  bobot: z.number().int().min(1).max(5).nullable().optional(),
});

/** Validasi struktur soal (FR-KON-004, CLAUDE.md §7). Teks HTML diperiksa terpisah setelah sanitasi. */
export const skemaSoal = z
  .object({
    subtes: z.enum(SUBTES, { error: "Subtes wajib dipilih." }),
    topikId: z.string().min(1, "Topik wajib dipilih."),
    teks: z.string(),
    pembahasan: z.string(),
    opsi: z.array(skemaOpsi).length(5),
  })
  .superRefine((v, ctx) => {
    const label = v.opsi.map((o) => o.label).sort().join("");
    if (label !== "ABCDE") ctx.addIssue({ code: "custom", path: ["opsi"], message: "Opsi harus berlabel A sampai E." });
    if (v.subtes === "TKP") {
      const bobot = v.opsi.map((o) => o.bobot ?? 0).sort().join("");
      if (bobot !== "12345") ctx.addIssue({ code: "custom", path: ["bobot"], message: "Setiap bobot 1–5 harus dipakai tepat satu kali." });
    } else {
      const kunci = v.opsi.filter((o) => o.isKunci).length;
      if (kunci !== 1) ctx.addIssue({ code: "custom", path: ["kunci"], message: "Pilih tepat satu kunci jawaban." });
    }
  });
export type InputSoal = z.infer<typeof skemaSoal>;

/** Normalisasi opsi: TWK/TIU tanpa bobot, TKP tanpa kunci. */
export function normalisasiOpsi(subtes: SubtesT, opsi: InputSoal["opsi"]) {
  return [...opsi]
    .sort((a, b) => a.label.localeCompare(b.label))
    .map((o) => ({
      label: o.label,
      teks: o.teks.trim(),
      gambar: o.gambar || null,
      isKunci: subtes === "TKP" ? false : Boolean(o.isKunci),
      bobot: subtes === "TKP" ? (o.bobot ?? null) : null,
    }));
}
