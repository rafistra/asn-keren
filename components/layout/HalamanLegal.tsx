import { bacaDokumenLegal } from "@/lib/legal";
import { HtmlAman } from "@/components/cat/TampilanSoal";

/** FR-BRD-002: judul, tanggal berlaku, lalu isi dokumen dengan heading bernomor. */
export async function HalamanLegal({ nama, judul }: { nama: "syarat-ketentuan" | "kebijakan-privasi"; judul: string }) {
  const d = await bacaDokumenLegal(nama);
  return (
    <article className="mx-auto w-full max-w-[720px] px-4 py-10 md:px-6">
      <h1 className="type-h1">{judul}</h1>
      <p className="mt-2 text-text-muted">Berlaku sejak {d.berlakuSejak}</p>
      <HtmlAman html={d.html} className="mt-8 type-body" />
    </article>
  );
}
