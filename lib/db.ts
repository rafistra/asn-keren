import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

const globalUntukPrisma = globalThis as unknown as { prisma?: PrismaClient };

function buatKlien() {
  // Pool cukup besar agar 500 peserta bersamaan tidak mengantre koneksi (NFR-007).
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL, max: Number(process.env.DB_POOL_MAX ?? 30) });
  return new PrismaClient({ adapter });
}

export const db = globalUntukPrisma.prisma ?? buatKlien();

if (process.env.NODE_ENV !== "production") globalUntukPrisma.prisma = db;

export type Db = typeof db;
export type Tx = Parameters<Parameters<typeof db.$transaction>[0]>[0];
