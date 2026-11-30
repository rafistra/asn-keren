-- CreateEnum
CREATE TYPE "StatusTransaksi" AS ENUM ('BELUM_DIKLAIM', 'DIKLAIM');

-- CreateTable
CREATE TABLE "TransaksiLynk" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "nominal" INTEGER NOT NULL,
    "payload" JSONB NOT NULL,
    "diterimaAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "StatusTransaksi" NOT NULL DEFAULT 'BELUM_DIKLAIM',
    "diklaimOlehId" TEXT,
    "diklaimAt" TIMESTAMP(3),

    CONSTRAINT "TransaksiLynk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TransaksiLynk_refId_key" ON "TransaksiLynk"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "TransaksiLynk_messageId_key" ON "TransaksiLynk"("messageId");

-- CreateIndex
CREATE INDEX "TransaksiLynk_status_diterimaAt_idx" ON "TransaksiLynk"("status", "diterimaAt");

-- CreateIndex
CREATE INDEX "TransaksiLynk_diklaimOlehId_idx" ON "TransaksiLynk"("diklaimOlehId");

-- AddForeignKey
ALTER TABLE "TransaksiLynk" ADD CONSTRAINT "TransaksiLynk_diklaimOlehId_fkey" FOREIGN KEY ("diklaimOlehId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
