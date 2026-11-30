// Worker tugas terjadwal: berjalan sebagai service Docker terpisah (`pnpm worker`).
import "dotenv/config";
import cron from "node-cron";
import { tugasHarian, tugasPerMenit } from "../server/tugas";

const ZONA = process.env.APP_TIMEZONE ?? "Asia/Makassar";
let sibuk = false;

async function jalankan(nama: string, f: () => Promise<unknown>) {
  try {
    const r = await f();
    console.log(`[worker] ${new Date().toISOString()} ${nama}`, JSON.stringify(r));
  } catch (e) {
    console.error(`[worker] ${nama} gagal`, e);
  }
}

cron.schedule("* * * * *", async () => {
  if (sibuk) return;
  sibuk = true;
  await jalankan("per-menit", () => tugasPerMenit());
  sibuk = false;
});

// FR-PKT-005: tugas harian pukul 00.05 WITA.
cron.schedule("5 0 * * *", () => jalankan("harian", () => tugasHarian()), { timezone: ZONA });

console.log(`[worker] berjalan (zona ${ZONA})`);
void jalankan("per-menit", () => tugasPerMenit());
