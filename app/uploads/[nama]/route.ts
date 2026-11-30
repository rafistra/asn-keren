import { bacaGambar } from "@/lib/unggah";

export async function GET(_req: Request, { params }: { params: Promise<{ nama: string }> }) {
  const { nama } = await params;
  const g = await bacaGambar(nama);
  if (!g) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(g.isi), {
    headers: {
      "Content-Type": g.tipe,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
