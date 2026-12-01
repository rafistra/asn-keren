// Impor bahan konten (soal + bab modul) dari folder batch. Semua hasil berstatus Draf.
//
//   pnpm impor-konten --topik                                  # daftar topik untuk pemetaan
//   pnpm impor-konten bahan/siap/<batch> --periksa             # validasi saja, tanpa menulis
//   pnpm impor-konten bahan/siap/<batch> --admin <email-admin> # impor
//
// Format batch: bahan/README.md.
import "dotenv/config";
import { db } from "../lib/db";
import { daftarTopikTeks, prosesBatch, type HasilBerkas } from "../server/kon/impor-konten";

const argv = process.argv.slice(2);
const ambil = (k: string) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const ada = (k: string) => argv.includes(`--${k}`);

const LABEL: Record<HasilBerkas["status"], string> = { siap: "SIAP", diimpor: "DIIMPOR", dilewati: "DILEWATI", error: "ERROR" };

async function main() {
  if (ada("topik")) {
    console.log(await daftarTopikTeks());
    return 0;
  }
  const folder = argv.find((a, i) => !a.startsWith("--") && argv[i - 1] !== "--admin");
  const periksa = ada("periksa");
  const email = ambil("admin");
  if (!folder || (!periksa && !email)) {
    console.error("Pemakaian: pnpm impor-konten <folder-batch> (--periksa | --admin <email-admin>)\n          pnpm impor-konten --topik");
    return 2;
  }
  let adminId: string | null = null;
  if (!periksa) {
    const a = await db.user.findUnique({ where: { email: email! }, select: { id: true, role: true } });
    if (!a || a.role !== "ADMIN") {
      console.error(`Akun Admin ${email} tidak ditemukan.`);
      return 2;
    }
    adminId = a.id;
  }

  const hasil = await prosesBatch(folder, { adminId });
  for (const h of hasil) {
    console.log(`${LABEL[h.status].padEnd(8)} ${h.berkas}${h.id ? `  → ${h.jenis === "soal" ? "#" : ""}${h.id}` : ""}`);
    for (const p of h.pesan) console.log(`         - ${p}`);
    for (const p of h.peringatan) console.log(`         ! ${p}`);
  }
  const n = (s: HasilBerkas["status"]) => hasil.filter((h) => h.status === s).length;
  console.log(
    `\n${hasil.length} berkas: ${periksa ? `${n("siap")} siap` : `${n("diimpor")} diimpor`} · ${n("dilewati")} dilewati · ${n("error")} error · ${hasil.reduce((a, h) => a + h.peringatan.length, 0)} peringatan`,
  );
  if (!periksa && n("diimpor")) console.log("Semua hasil impor berstatus Draf. Tinjau di /admin/soal dan /admin/modul sebelum ditayangkan.");
  return n("error") ? 1 : 0;
}

main()
  .then(async (kode) => {
    await db.$disconnect();
    process.exit(kode);
  })
  .catch(async (e) => {
    console.error(e instanceof Error ? e.message : e);
    await db.$disconnect();
    process.exit(1);
  });
