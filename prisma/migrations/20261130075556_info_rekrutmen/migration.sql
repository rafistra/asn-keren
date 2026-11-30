-- CreateEnum
CREATE TYPE "KategoriInfo" AS ENUM ('PENGUMUMAN', 'JADWAL', 'TIPS');

-- CreateTable
CREATE TABLE "InfoRekrutmen" (
    "id" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "kategori" "KategoriInfo" NOT NULL,
    "ringkasan" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "sumberUrl" TEXT NOT NULL,
    "tanggalAcara" TIMESTAMP(3),
    "sampul" TEXT,
    "status" "StatusKonten" NOT NULL DEFAULT 'DRAF',
    "terbitAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InfoRekrutmen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InfoRekrutmen_slug_key" ON "InfoRekrutmen"("slug");

-- CreateIndex
CREATE INDEX "InfoRekrutmen_status_terbitAt_idx" ON "InfoRekrutmen"("status", "terbitAt");

-- CreateIndex
CREATE INDEX "InfoRekrutmen_kategori_tanggalAcara_idx" ON "InfoRekrutmen"("kategori", "tanggalAcara");
