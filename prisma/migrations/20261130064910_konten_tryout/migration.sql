-- CreateEnum
CREATE TYPE "Subtes" AS ENUM ('TWK', 'TIU', 'TKP');

-- CreateEnum
CREATE TYPE "StatusKonten" AS ENUM ('DRAF', 'TAYANG');

-- CreateEnum
CREATE TYPE "JenisPaket" AS ENUM ('GRATIS', 'PREMIUM');

-- CreateEnum
CREATE TYPE "StatusSesi" AS ENUM ('BERJALAN', 'SELESAI');

-- CreateTable
CREATE TABLE "Topik" (
    "id" TEXT NOT NULL,
    "subtes" "Subtes" NOT NULL,
    "nama" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Topik_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AturanCat" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "dasarKetentuan" TEXT NOT NULL,
    "jumlahTwk" INTEGER NOT NULL,
    "jumlahTiu" INTEGER NOT NULL,
    "jumlahTkp" INTEGER NOT NULL,
    "durasiMenit" INTEGER NOT NULL,
    "nilaiBenar" INTEGER NOT NULL,
    "nilaiSalah" INTEGER NOT NULL,
    "pgTwk" INTEGER NOT NULL,
    "pgTiu" INTEGER NOT NULL,
    "pgTkp" INTEGER NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AturanCat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Soal" (
    "id" SERIAL NOT NULL,
    "subtes" "Subtes" NOT NULL,
    "topikId" TEXT NOT NULL,
    "teks" TEXT NOT NULL,
    "pembahasan" TEXT NOT NULL,
    "status" "StatusKonten" NOT NULL DEFAULT 'DRAF',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Soal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OpsiSoal" (
    "id" TEXT NOT NULL,
    "soalId" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "teks" TEXT NOT NULL,
    "gambar" TEXT,
    "isKunci" BOOLEAN NOT NULL DEFAULT false,
    "bobot" INTEGER,

    CONSTRAINT "OpsiSoal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaketTryout" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "jenis" "JenisPaket" NOT NULL,
    "aturanCatId" TEXT NOT NULL,
    "status" "StatusKonten" NOT NULL DEFAULT 'DRAF',
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaketTryout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaketSoal" (
    "id" TEXT NOT NULL,
    "paketId" TEXT NOT NULL,
    "soalId" INTEGER NOT NULL,
    "urutan" INTEGER NOT NULL,
    "contohPembahasan" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "PaketSoal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BabModul" (
    "id" TEXT NOT NULL,
    "subtes" "Subtes" NOT NULL,
    "topikId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "ringkasan" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "estimasiMenit" INTEGER NOT NULL,
    "status" "StatusKonten" NOT NULL DEFAULT 'DRAF',
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BabModul_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pemeliharaan" (
    "id" TEXT NOT NULL,
    "mulai" TIMESTAMP(3) NOT NULL,
    "durasiMenit" INTEGER NOT NULL,
    "keterangan" TEXT NOT NULL,
    "dibatalkan" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pemeliharaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SesiTryout" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paketId" TEXT NOT NULL,
    "percobaanKe" INTEGER NOT NULL,
    "mulaiAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "batasWaktu" TIMESTAMP(3) NOT NULL,
    "ditutupAt" TIMESTAMP(3),
    "status" "StatusSesi" NOT NULL DEFAULT 'BERJALAN',
    "waktuHabis" BOOLEAN NOT NULL DEFAULT false,
    "soalTerakhir" INTEGER NOT NULL DEFAULT 0,
    "tokenTab" TEXT,
    "skorTwk" INTEGER,
    "skorTiu" INTEGER,
    "skorTkp" INTEGER,
    "skorTotal" INTEGER,
    "memenuhiPg" BOOLEAN,
    "benarTwk" INTEGER,
    "salahTwk" INTEGER,
    "kosongTwk" INTEGER,
    "benarTiu" INTEGER,
    "salahTiu" INTEGER,
    "kosongTiu" INTEGER,
    "kosongTkp" INTEGER,
    "durasiDetik" INTEGER,

    CONSTRAINT "SesiTryout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Jawaban" (
    "id" TEXT NOT NULL,
    "sesiId" TEXT NOT NULL,
    "soalId" INTEGER NOT NULL,
    "opsiLabel" TEXT,
    "ragu" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Jawaban_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgresBab" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "babId" TEXT NOT NULL,
    "selesaiAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProgresBab_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Topik_subtes_nama_key" ON "Topik"("subtes", "nama");

-- CreateIndex
CREATE INDEX "Soal_subtes_status_idx" ON "Soal"("subtes", "status");

-- CreateIndex
CREATE INDEX "Soal_topikId_idx" ON "Soal"("topikId");

-- CreateIndex
CREATE UNIQUE INDEX "OpsiSoal_soalId_label_key" ON "OpsiSoal"("soalId", "label");

-- CreateIndex
CREATE INDEX "PaketTryout_status_urutan_idx" ON "PaketTryout"("status", "urutan");

-- CreateIndex
CREATE INDEX "PaketSoal_soalId_idx" ON "PaketSoal"("soalId");

-- CreateIndex
CREATE UNIQUE INDEX "PaketSoal_paketId_soalId_key" ON "PaketSoal"("paketId", "soalId");

-- CreateIndex
CREATE UNIQUE INDEX "BabModul_slug_key" ON "BabModul"("slug");

-- CreateIndex
CREATE INDEX "BabModul_subtes_status_urutan_idx" ON "BabModul"("subtes", "status", "urutan");

-- CreateIndex
CREATE INDEX "Pemeliharaan_mulai_idx" ON "Pemeliharaan"("mulai");

-- CreateIndex
CREATE INDEX "SesiTryout_paketId_percobaanKe_status_idx" ON "SesiTryout"("paketId", "percobaanKe", "status");

-- CreateIndex
CREATE INDEX "SesiTryout_status_batasWaktu_idx" ON "SesiTryout"("status", "batasWaktu");

-- CreateIndex
CREATE INDEX "SesiTryout_userId_ditutupAt_idx" ON "SesiTryout"("userId", "ditutupAt");

-- CreateIndex
CREATE UNIQUE INDEX "SesiTryout_userId_paketId_percobaanKe_key" ON "SesiTryout"("userId", "paketId", "percobaanKe");

-- CreateIndex
CREATE UNIQUE INDEX "Jawaban_sesiId_soalId_key" ON "Jawaban"("sesiId", "soalId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgresBab_userId_babId_key" ON "ProgresBab"("userId", "babId");

-- AddForeignKey
ALTER TABLE "Soal" ADD CONSTRAINT "Soal_topikId_fkey" FOREIGN KEY ("topikId") REFERENCES "Topik"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OpsiSoal" ADD CONSTRAINT "OpsiSoal_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "Soal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaketTryout" ADD CONSTRAINT "PaketTryout_aturanCatId_fkey" FOREIGN KEY ("aturanCatId") REFERENCES "AturanCat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaketSoal" ADD CONSTRAINT "PaketSoal_paketId_fkey" FOREIGN KEY ("paketId") REFERENCES "PaketTryout"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaketSoal" ADD CONSTRAINT "PaketSoal_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "Soal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BabModul" ADD CONSTRAINT "BabModul_topikId_fkey" FOREIGN KEY ("topikId") REFERENCES "Topik"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SesiTryout" ADD CONSTRAINT "SesiTryout_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SesiTryout" ADD CONSTRAINT "SesiTryout_paketId_fkey" FOREIGN KEY ("paketId") REFERENCES "PaketTryout"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Jawaban" ADD CONSTRAINT "Jawaban_sesiId_fkey" FOREIGN KEY ("sesiId") REFERENCES "SesiTryout"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Jawaban" ADD CONSTRAINT "Jawaban_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "Soal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgresBab" ADD CONSTRAINT "ProgresBab_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgresBab" ADD CONSTRAINT "ProgresBab_babId_fkey" FOREIGN KEY ("babId") REFERENCES "BabModul"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RB-TRY-001: maksimal satu sesi BERJALAN per peserta.
CREATE UNIQUE INDEX "SesiTryout_satu_berjalan_per_user" ON "SesiTryout"("userId") WHERE "status" = 'BERJALAN';

-- FR-KON-006: hanya satu versi Aturan CAT yang aktif.
CREATE UNIQUE INDEX "AturanCat_satu_aktif" ON "AturanCat"("aktif") WHERE "aktif" = true;

-- Validasi data soal di tingkat basis data.
ALTER TABLE "OpsiSoal" ADD CONSTRAINT "OpsiSoal_label_cek" CHECK ("label" IN ('A','B','C','D','E'));
ALTER TABLE "OpsiSoal" ADD CONSTRAINT "OpsiSoal_bobot_cek" CHECK ("bobot" IS NULL OR "bobot" BETWEEN 1 AND 5);
