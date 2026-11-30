/** Unggah gambar ke /api/unggah. Mengembalikan URL atau melempar pesan galat. */
export async function unggahGambar(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/unggah", { method: "POST", body: fd });
  const j = (await r.json().catch(() => ({}))) as { url?: string; pesan?: string };
  if (!r.ok || !j.url) throw new Error(j.pesan ?? "Gambar harus JPG, PNG, atau WebP, maksimal 1 MB.");
  return j.url;
}
