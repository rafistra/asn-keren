-- CreateTable
CREATE TABLE "PeriodeFormasi" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "sumberUrl" TEXT NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT false,
    "imporAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PeriodeFormasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Formasi" (
    "id" TEXT NOT NULL,
    "periodeId" TEXT NOT NULL,
    "instansi" TEXT NOT NULL,
    "jabatan" TEXT NOT NULL,
    "jenjang" TEXT NOT NULL,
    "kualifikasi" TEXT NOT NULL,
    "provinsi" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "jenisFormasi" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,

    CONSTRAINT "Formasi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Formasi_periodeId_instansi_idx" ON "Formasi"("periodeId", "instansi");

-- CreateIndex
CREATE INDEX "Formasi_periodeId_provinsi_idx" ON "Formasi"("periodeId", "provinsi");

-- AddForeignKey
ALTER TABLE "Formasi" ADD CONSTRAINT "Formasi_periodeId_fkey" FOREIGN KEY ("periodeId") REFERENCES "PeriodeFormasi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- FR-FRM-001: pencarian sebagian kata pada kualifikasi pendidikan memakai pg_trgm.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "Formasi_kualifikasi_trgm" ON "Formasi" USING gin ("kualifikasi" gin_trgm_ops);

-- Hanya satu periode aktif.
CREATE UNIQUE INDEX "PeriodeFormasi_satu_aktif" ON "PeriodeFormasi"("aktif") WHERE "aktif" = true;
