-- CreateTable
CREATE TABLE "SesiBerakhir" (
    "tokenHash" TEXT NOT NULL,
    "alasan" TEXT NOT NULL,
    "waktu" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SesiBerakhir_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateIndex
CREATE INDEX "SesiBerakhir_waktu_idx" ON "SesiBerakhir"("waktu");
