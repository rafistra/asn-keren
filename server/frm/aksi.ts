"use server";

import { revalidatePath } from "next/cache";
import { sesiAdmin } from "@/lib/sesi";
import { fileBarisErrorFormasi, templateFormasi, type HasilBarisFormasi } from "@/lib/impor-formasi";
import { aktifkanPeriode, buatPeriode, imporFormasi, periksaFileFormasi } from "./layanan";

const TOLAK = { ok: false as const, pesan: "Tidak berhak." };

export async function aksiBuatPeriode(input: unknown) {
  const s = await sesiAdmin();
  if (!s) return { ...TOLAK, field: "" };
  const r = await buatPeriode(s.user.id, input);
  revalidatePath("/admin/formasi");
  return r;
}
export async function aksiAktifkanPeriode(id: string) {
  const s = await sesiAdmin();
  if (!s) return TOLAK;
  const r = await aktifkanPeriode(s.user.id, String(id));
  revalidatePath("/admin/formasi");
  revalidatePath("/formasi");
  return r;
}
export async function aksiTemplateFormasi() {
  if (!(await sesiAdmin())) return null;
  return (await templateFormasi()).toString("base64");
}
export async function aksiPeriksaFormasi(form: FormData) {
  if (!(await sesiAdmin())) return TOLAK;
  const f = form.get("file");
  if (!(f instanceof File)) return { ok: false as const, pesan: "File harus .xlsx, maksimal 20 MB." };
  return periksaFileFormasi(f.name, Buffer.from(await f.arrayBuffer()));
}
export async function aksiImporFormasi(form: FormData) {
  const s = await sesiAdmin();
  if (!s) return TOLAK;
  const f = form.get("file");
  const periodeId = String(form.get("periodeId") ?? "");
  if (!(f instanceof File)) return { ok: false as const, pesan: "File harus .xlsx, maksimal 20 MB." };
  const p = await periksaFileFormasi(f.name, Buffer.from(await f.arrayBuffer()));
  if (!p.ok) return p;
  const r = await imporFormasi(s.user.id, periodeId, p.hasil, form.get("ganti") === "1");
  revalidatePath("/admin/formasi");
  revalidatePath("/formasi");
  return r;
}
export async function aksiUnduhErrorFormasi(hasil: HasilBarisFormasi[]) {
  if (!(await sesiAdmin())) return null;
  return (await fileBarisErrorFormasi(hasil)).toString("base64");
}
