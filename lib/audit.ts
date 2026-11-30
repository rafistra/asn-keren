import { db, type Tx } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

/** Catat aksi Admin yang mengubah data (NFR-003). */
export async function catatAudit(
  p: { adminId: string; aksi: string; entitas: string; entitasId?: string | null; data?: Prisma.InputJsonValue },
  tx: Tx | typeof db = db,
) {
  await tx.auditLog.create({ data: { adminId: p.adminId, aksi: p.aksi, entitas: p.entitas, entitasId: p.entitasId ?? null, data: p.data } });
}
