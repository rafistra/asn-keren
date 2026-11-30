-- CreateTable
CREATE TABLE "PengaturanPaket" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "harga" INTEGER NOT NULL,
    "urlProdukLynk" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PengaturanPaket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PengingatMasaAktif" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sisaHari" INTEGER NOT NULL,
    "premiumSampai" TIMESTAMP(3) NOT NULL,
    "waktu" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PengingatMasaAktif_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PengingatMasaAktif_userId_sisaHari_premiumSampai_key" ON "PengingatMasaAktif"("userId", "sisaHari", "premiumSampai");
