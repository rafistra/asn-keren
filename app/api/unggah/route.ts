import { NextResponse } from "next/server";
import { sesiAdmin } from "@/lib/sesi";
import { MAKS_GAMBAR, PESAN_GAMBAR, simpanGambar } from "@/lib/unggah";

// Unggah gambar soal, materi, dan sampul info (khusus Admin).
export async function POST(req: Request) {
  if (!(await sesiAdmin())) return NextResponse.json({ pesan: "Tidak ditemukan" }, { status: 404 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size > MAKS_GAMBAR) return NextResponse.json({ pesan: PESAN_GAMBAR }, { status: 400 });
  const r = await simpanGambar(new Uint8Array(await file.arrayBuffer()));
  if (!r.ok) return NextResponse.json({ pesan: r.pesan }, { status: 400 });
  return NextResponse.json({ url: r.url });
}
