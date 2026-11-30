// Data uji buatan sendiri (CLAUDE.md §9). Tidak disalin dari sumber berhak cipta.
import type { Db } from "../lib/db";
import { ATURAN_SKD_2026, TOPIK_AWAL } from "./seed-konten";

type Subtes = "TWK" | "TIU" | "TKP";
const LABEL = ["A", "B", "C", "D", "E"] as const;

const TWK_DASAR = [
  ["Lambang negara Indonesia adalah…", ["Garuda Pancasila", "Bendera Merah Putih", "Lagu Indonesia Raya", "Bahasa Indonesia", "Bhinneka Tunggal Ika"], 0],
  ["Semboyan bangsa Indonesia tertulis pada…", ["Pita yang dicengkeram Garuda", "Perisai di dada Garuda", "Pembukaan UUD 1945", "Batang tubuh UUD 1945", "Teks proklamasi"], 0],
  ["Bahasa resmi negara diatur dalam UUD 1945 pasal…", ["36", "35", "36A", "36B", "37"], 0],
  ["Sikap yang mencerminkan nasionalisme adalah…", ["Mengutamakan produk dalam negeri", "Menolak semua budaya asing", "Mengutamakan kepentingan golongan", "Bersikap acuh terhadap lingkungan", "Membeda-bedakan suku"], 0],
  ["Integritas seorang ASN tampak ketika ia…", ["Menolak gratifikasi", "Menerima hadiah dari rekanan", "Menunda pekerjaan", "Membocorkan rahasia jabatan", "Bekerja sesuai suasana hati"], 0],
] as const;

function soalTwk(i: number) {
  const [t, opsi, k] = TWK_DASAR[i % TWK_DASAR.length];
  const geser = i % 5;
  const urut = LABEL.map((_, j) => opsi[(j + geser) % 5]);
  const kunci = (k - geser + 5) % 5;
  return { teks: `${t} (latihan ${i + 1})`, opsi: urut as readonly string[], kunci, pembahasan: `Jawaban yang tepat adalah "${opsi[k]}".` };
}

function soalTiu(i: number) {
  const a = 3 + (i % 9);
  const b = 2 + ((i * 7) % 11);
  const benar = a * b + i;
  const salah = [benar + 1, benar - 2, benar + 5, benar + 10];
  const posisi = i % 5;
  const opsi = [...salah];
  opsi.splice(posisi, 0, benar);
  return {
    teks: `Hasil dari ${a} × ${b} + ${i} adalah…`,
    opsi: opsi.map(String),
    kunci: posisi,
    pembahasan: `${a} × ${b} = ${a * b}, lalu ditambah ${i} sehingga hasilnya ${benar}.`,
  };
}

function soalTkp(i: number) {
  const bobot = [[5, 4, 3, 2, 1], [1, 3, 5, 2, 4], [2, 5, 1, 4, 3], [4, 1, 2, 3, 5], [3, 2, 4, 5, 1]][i % 5];
  return {
    teks: `Situasi kerja ${i + 1}: rekan kerja meminta bantuan saat Anda sedang menyelesaikan tugas mendesak. Sikap Anda…`,
    opsi: ["Menyelesaikan tugas lalu membantu", "Membantu sebisanya sambil bekerja", "Menolak dengan sopan", "Mengabaikan permintaan", "Meminta orang lain membantu"],
    bobot,
    pembahasan: "Sikap terbaik adalah tetap bertanggung jawab pada tugas sambil menunjukkan kepedulian kepada rekan kerja.",
  };
}

export async function siapkanAturanDanTopik(db: Db) {
  const aturan = (await db.aturanCat.findFirst({ where: { aktif: true } })) ?? (await db.aturanCat.create({ data: { ...ATURAN_SKD_2026, aktif: true } }));
  for (const [subtes, daftar] of Object.entries(TOPIK_AWAL) as [Subtes, readonly string[]][]) {
    for (const nama of daftar) await db.topik.upsert({ where: { subtes_nama: { subtes, nama } }, create: { subtes, nama }, update: {} });
  }
  const topik = await db.topik.findMany();
  const topikPer = (s: Subtes) => topik.filter((t) => t.subtes === s);
  return { aturan, topikPer };
}

/** Buat soal Tayang sejumlah n untuk satu subtes, mulai dari indeks `dari`. */
export async function buatSoalUji(db: Db, subtes: Subtes, n: number, dari = 0) {
  const { topikPer } = await siapkanAturanDanTopik(db);
  const daftarTopik = topikPer(subtes);
  const ids: number[] = [];
  for (let k = 0; k < n; k++) {
    const i = dari + k;
    const topikId = daftarTopik[i % daftarTopik.length].id;
    if (subtes === "TKP") {
      const s = soalTkp(i);
      const r = await db.soal.create({
        data: {
          subtes, topikId, status: "TAYANG",
          teks: `<p>${s.teks}</p>`, pembahasan: `<p>${s.pembahasan}</p>`,
          opsi: { create: LABEL.map((l, j) => ({ label: l, teks: s.opsi[j], bobot: s.bobot[j], isKunci: false })) },
        },
      });
      ids.push(r.id);
    } else {
      const s = subtes === "TWK" ? soalTwk(i) : soalTiu(i);
      const r = await db.soal.create({
        data: {
          subtes, topikId, status: "TAYANG",
          teks: `<p>${s.teks}</p>`, pembahasan: `<p>${s.pembahasan}</p>`,
          opsi: { create: LABEL.map((l, j) => ({ label: l, teks: s.opsi[j], isKunci: j === s.kunci })) },
        },
      });
      ids.push(r.id);
    }
  }
  return ids;
}

/** Paket Tayang lengkap sesuai Aturan CAT aktif. */
export async function buatPaketUji(db: Db, nama: string, jenis: "GRATIS" | "PREMIUM", opsi: { urutan?: number; contoh?: number } = {}) {
  const { aturan } = await siapkanAturanDanTopik(db);
  const off = (await db.soal.count()) + 1;
  const twk = await buatSoalUji(db, "TWK", aturan.jumlahTwk, off);
  const tiu = await buatSoalUji(db, "TIU", aturan.jumlahTiu, off);
  const tkp = await buatSoalUji(db, "TKP", aturan.jumlahTkp, off);
  const semua = [...twk, ...tiu, ...tkp];
  const contoh = jenis === "GRATIS" ? (opsi.contoh ?? 3) : 0;
  return db.paketTryout.create({
    data: {
      nama, jenis, aturanCatId: aturan.id, status: "TAYANG", urutan: opsi.urutan ?? 0,
      soal: { create: semua.map((soalId, i) => ({ soalId, urutan: i + 1, contohPembahasan: i < contoh })) },
    },
    include: { soal: { orderBy: { urutan: "asc" } }, aturanCat: true },
  });
}
