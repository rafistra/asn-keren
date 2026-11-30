"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { ambilSesi } from "@/lib/sesi";

const skema = z.enum(["TERANG", "GELAP", "SISTEM"]);

/** FR-AUT-008: mode tampilan disimpan di akun dan berlaku di semua perangkat. */
export async function simpanTema(input: unknown) {
  const tema = skema.safeParse(input);
  if (!tema.success) return { ok: false as const };
  const s = await ambilSesi();
  if (!s) return { ok: false as const };
  await db.user.update({ where: { id: s.user.id }, data: { preferensiTema: tema.data } });
  return { ok: true as const };
}
