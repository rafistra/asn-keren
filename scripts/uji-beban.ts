// Uji beban NFR-007: N peserta mengerjakan tryout bersamaan.
//
// Pemakaian (terhadap server produksi `next start`, BUKAN produksi aktif):
//   DATABASE_URL=<db-uji> BETTER_AUTH_SECRET=<sama dengan server> \
//     pnpm exec tsx scripts/uji-beban.ts --url http://localhost:3200 --peserta 500 --detik 120
//
// Setiap peserta virtual: memuat Layar CAT sekali, mengklaim tab, lalu menyimpan jawaban
// setiap 3–6 detik (seperti peserta sungguhan) sampai durasi habis.
import "dotenv/config";
import { createHmac, randomBytes } from "node:crypto";
import { db } from "../lib/db";
import { hashKataSandi } from "../lib/kata-sandi";
import { buatPaketUji } from "../prisma/data-uji";

const arg = (k: string, b: string) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : b;
};
// Beberapa URL dipisah koma = beberapa replika app (pembagian round-robin per peserta).
const DAFTAR_URL = arg("url", "http://localhost:3200").split(",").map((u) => u.trim().replace(/\/$/, ""));
const URL_DASAR = DAFTAR_URL[0];
const N = Number(arg("peserta", "500"));
const DETIK = Number(arg("detik", "120"));
const RAHASIA = process.env.BETTER_AUTH_SECRET ?? "";
const AMAN = URL_DASAR.startsWith("https://");
const NAMA_COOKIE = `${AMAN ? "__Secure-" : ""}better-auth.session_token`;

function cookieSesi(token: string) {
  const tanda = createHmac("sha256", RAHASIA).update(token).digest("base64");
  return `${NAMA_COOKIE}=${encodeURIComponent(`${token}.${tanda}`)}`;
}

function persentil(arr: number[], p: number) {
  if (arr.length === 0) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return Math.round(s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]);
}

async function siapkan() {
  let paket = await db.paketTryout.findFirst({ where: { status: "TAYANG", jenis: "GRATIS" }, include: { soal: true } });
  if (!paket) paket = await buatPaketUji(db, "Tryout Uji Beban", "GRATIS");
  const hash = await hashKataSandi("BebanUji123");
  const sekarang = new Date();
  const peserta: { cookie: string; sesiId: string }[] = [];
  for (let i = 0; i < N; i++) {
    const email = `beban-${i}@uji.local`;
    let u = await db.user.findUnique({ where: { email } });
    if (!u) {
      const id = crypto.randomUUID();
      u = await db.user.create({
        data: { id, name: `Peserta Beban ${i}`, email, emailVerified: true, accounts: { create: { id: crypto.randomUUID(), providerId: "credential", accountId: id, password: hash } } },
      });
    }
    await db.session.deleteMany({ where: { userId: u.id } });
    await db.sesiTryout.deleteMany({ where: { userId: u.id } });
    const token = randomBytes(24).toString("base64url");
    await db.session.create({ data: { id: crypto.randomUUID(), token, userId: u.id, expiresAt: new Date(sekarang.getTime() + 86_400_000), userAgent: "uji-beban" } });
    const sesi = await db.sesiTryout.create({
      data: { userId: u.id, paketId: paket.id, percobaanKe: 1, mulaiAt: sekarang, batasWaktu: new Date(sekarang.getTime() + 100 * 60_000) },
    });
    peserta.push({ cookie: cookieSesi(token), sesiId: sesi.id });
  }
  return { paketId: paket.id, soalId: paket.soal.map((s) => s.soalId), peserta };
}

async function main() {
  if (!RAHASIA) throw new Error("BETTER_AUTH_SECRET wajib sama dengan server yang diuji.");
  console.log(`Menyiapkan ${N} peserta…`);
  const { paketId, soalId, peserta } = await siapkan();
  const latHalaman: number[] = [];
  const latJawaban: number[] = [];
  let galat = 0;
  const kodeGalat = new Map<number | string, number>();
  const catat = (k: number | string) => {
    galat += 1;
    kodeGalat.set(k, (kodeGalat.get(k) ?? 0) + 1);
  };
  const selesai = Date.now() + DETIK * 1000;
  console.log(`Mulai: ${N} peserta bersamaan selama ${DETIK} detik terhadap ${DAFTAR_URL.join(", ")}`);

  await Promise.all(
    peserta.map(async (p, i) => {
      // Sebar kedatangan dalam 10 detik pertama.
      await new Promise((r) => setTimeout(r, (i / N) * 10_000));
      const URL_PESERTA = DAFTAR_URL[i % DAFTAR_URL.length];
      const t0 = performance.now();
      try {
        const r = await fetch(`${URL_PESERTA}/tryout/${paketId}/ujian`, { headers: { cookie: p.cookie } });
        await r.arrayBuffer();
        if (r.ok) latHalaman.push(performance.now() - t0);
        else catat(`halaman ${r.status}`);
      } catch {
        catat("halaman jaringan");
      }
      let tokenTab = "";
      try {
        const r = await fetch(`${URL_PESERTA}/api/sesi/${p.sesiId}/klaim-tab`, { method: "POST", headers: { cookie: p.cookie } });
        tokenTab = ((await r.json()) as { tokenTab: string }).tokenTab;
      } catch {
        catat("klaim-tab");
        return;
      }
      let nomor = 0;
      while (Date.now() < selesai) {
        await new Promise((r) => setTimeout(r, 3000 + Math.random() * 3000));
        if (Date.now() >= selesai) break;
        const s = soalId[nomor % soalId.length];
        const t = performance.now();
        try {
          const r = await fetch(`${URL_PESERTA}/api/sesi/${p.sesiId}/jawaban`, {
            method: "POST",
            headers: { cookie: p.cookie, "content-type": "application/json" },
            body: JSON.stringify({ soalId: s, opsiLabel: "ABCDE"[nomor % 5], ragu: nomor % 7 === 0, nomor, tokenTab }),
          });
          await r.arrayBuffer();
          if (r.ok) latJawaban.push(performance.now() - t);
          else catat(r.status);
        } catch {
          catat("jaringan");
        }
        nomor += 1;
      }
    }),
  );

  const ringkas = (nama: string, a: number[]) =>
    `${nama}: n=${a.length} p50=${persentil(a, 50)}ms p95=${persentil(a, 95)}ms p99=${persentil(a, 99)}ms maks=${persentil(a, 100)}ms`;
  console.log("\n=== Hasil uji beban ===");
  console.log(ringkas("Muat Layar CAT", latHalaman));
  console.log(ringkas("Simpan jawaban", latJawaban));
  console.log(`Galat: ${galat}`, Object.fromEntries(kodeGalat));
  console.log(`Throughput simpan jawaban ≈ ${(latJawaban.length / DETIK).toFixed(1)} permintaan/detik`);
  await db.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await db.$disconnect();
  process.exit(1);
});
