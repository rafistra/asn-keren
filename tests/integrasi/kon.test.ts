import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/email", async (asli) => ({ ...(await asli<typeof import("@/lib/email")>()), kirimEmail: vi.fn(async () => true) }));

import { db } from "@/lib/db";
import { buatXlsx, KOLOM_IMPOR } from "@/lib/impor-soal";
import { dariWita } from "@/lib/waktu";
import { menghalangiMulai, teksBanner, teksHalangMulai, tampilkanBanner } from "@/lib/pemeliharaan";
import { buatPaketUji, buatSoalUji, siapkanAturanDanTopik } from "@/prisma/data-uji";
import { buatVersiBaru, jadikanAktif, simpanAturan } from "@/server/kon/aturan";
import { ringkasanAdmin } from "@/server/kon/dasbor";
import { estimasiMenit, simpanBab, slugify, tarikBab } from "@/server/kon/modul";
import { duplikatPaket, simpanPaket, syaratTayang, tarikPaket, tayangkanPaket, urutkanPaket } from "@/server/kon/paket";
import { bannerAktif, jadwalkanPemeliharaan, batalkanPemeliharaan } from "@/server/kon/pemeliharaan";
import { daftarSoal, hapusSoal, imporSoal, periksaFileImpor, simpanSoal, ubahStatusMassal } from "@/server/kon/soal";
import { daftarTopik, hapusTopik, tambahTopik, ubahTopik } from "@/server/kon/topik";
import { buatAdmin, buatPeserta, kosongkanDb } from "./bantu";

let adminId = "";
beforeEach(async () => {
  await kosongkanDb();
  adminId = (await buatAdmin()).user.id;
});

const opsiTwk = (kunci = "A") => ["A", "B", "C", "D", "E"].map((l) => ({ label: l, teks: `Opsi ${l}`, isKunci: l === kunci }));

describe("FR-KON-006 Aturan CAT", () => {
  it("FR-KON-006: nilai awal SKD 2026 sesuai KepmenPANRB 674/2026", async () => {
    const { aturan } = await siapkanAturanDanTopik(db);
    expect(aturan).toMatchObject({
      nama: "SKD 2026", dasarKetentuan: "KepmenPANRB 674/2026", jumlahTwk: 30, jumlahTiu: 35, jumlahTkp: 45,
      durasiMenit: 100, nilaiBenar: 5, nilaiSalah: 0, pgTwk: 65, pgTiu: 80, pgTkp: 166, aktif: true,
    });
  });
  it("FR-KON-006: Buat Versi Baru menyalin versi aktif; Jadikan Aktif mengganti default tanpa mengubah paket lama", async () => {
    const { aturan } = await siapkanAturanDanTopik(db);
    const r = await buatVersiBaru(adminId);
    expect(r.ok).toBe(true);
    const baru = await db.aturanCat.findUniqueOrThrow({ where: { id: r.ok ? r.id : "" } });
    expect(baru.jumlahTkp).toBe(45);
    expect(baru.aktif).toBe(false);
    const paket = await db.paketTryout.create({ data: { nama: "P", jenis: "GRATIS", aturanCatId: aturan.id } });
    await jadikanAktif(adminId, baru.id);
    expect((await db.aturanCat.findUniqueOrThrow({ where: { id: aturan.id } })).aktif).toBe(false);
    expect((await db.aturanCat.findUniqueOrThrow({ where: { id: baru.id } })).aktif).toBe(true);
    expect((await db.paketTryout.findUniqueOrThrow({ where: { id: paket.id } })).aturanCatId).toBe(aturan.id);
  });
  it("RB-KON-004: versi yang sudah dipakai paket tidak bisa diedit", async () => {
    const { aturan } = await siapkanAturanDanTopik(db);
    await db.paketTryout.create({ data: { nama: "P", jenis: "GRATIS", aturanCatId: aturan.id } });
    const r = await simpanAturan(adminId, aturan.id, { ...aturan, durasiMenit: 90 });
    expect(r).toEqual({ ok: false, pesan: "Dipakai 1 paket. Buat versi baru untuk mengubah." });
  });
});

describe("FR-KON-008 Kelola Topik", () => {
  it("FR-KON-008: topik awal sesuai PRD", async () => {
    await siapkanAturanDanTopik(db);
    const t = await daftarTopik();
    expect(t.filter((x) => x.subtes === "TWK")).toHaveLength(8);
    expect(t.filter((x) => x.subtes === "TIU").map((x) => x.nama)).toEqual(["Verbal", "Numerik", "Figural"]);
    expect(t.filter((x) => x.subtes === "TKP")).toHaveLength(6);
  });
  it("FR-KON-008: nama unik di dalam subtes; boleh sama di subtes lain", async () => {
    await siapkanAturanDanTopik(db);
    expect(await tambahTopik(adminId, { subtes: "TWK", nama: "pancasila" })).toEqual({ ok: false, pesan: "Nama topik sudah ada di subtes ini." });
    expect((await tambahTopik(adminId, { subtes: "TIU", nama: "Pancasila" })).ok).toBe(true);
    const t = await db.topik.findFirstOrThrow({ where: { subtes: "TIU", nama: "Pancasila" } });
    expect((await ubahTopik(adminId, t.id, "Analogi")).ok).toBe(true);
  });
  it("FR-KON-008: topik yang masih dipakai soal tidak bisa dihapus", async () => {
    await buatSoalUji(db, "TIU", 2);
    const t = await db.topik.findFirstOrThrow({ where: { subtes: "TIU", soal: { some: {} } }, include: { _count: { select: { soal: true } } } });
    expect(await hapusTopik(adminId, t.id)).toEqual({ ok: false, pesan: `Masih dipakai ${t._count.soal} soal.` });
    const kosong = await db.topik.findFirstOrThrow({ where: { soal: { none: {} }, bab: { none: {} } } });
    expect((await hapusTopik(adminId, kosong.id)).ok).toBe(true);
  });
});

describe("FR-KON-002 Impor Soal dari Excel", () => {
  it("FR-KON-002: hanya baris valid diimpor sebagai Draf; ringkasan valid/error", async () => {
    await siapkanAturanDanTopik(db);
    const baik = ["TWK", "Pancasila", "Soal 1", "a", "b", "c", "d", "e", "C", "", "", "", "", "", "Pembahasan"];
    const buruk = ["TWK", "Pancasila", "Soal 2", "a", "b", "c", "d", "e", "X", "", "", "", "", "", "Pembahasan"];
    const buf = await buatXlsx(KOLOM_IMPOR, [baik, buruk, baik]);
    const p = await periksaFileImpor("soal.xlsx", buf);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.hasil.filter((h) => h.status === "Valid")).toHaveLength(2);
    expect(p.hasil.find((h) => h.status === "Error")?.alasan).toEqual(["Baris 3: Kunci harus A–E"]);
    expect(await imporSoal(adminId, p.hasil)).toEqual({ ok: true, jumlah: 2 });
    const s = await db.soal.findMany({ include: { opsi: true } });
    expect(s.every((x) => x.status === "DRAF")).toBe(true);
    expect(s[0].opsi.find((o) => o.isKunci)?.label).toBe("C");
  });
  it("FR-KON-002: file bukan .xlsx, > 5 MB, atau > 500 baris ditolak", async () => {
    const pesan = "File harus .xlsx, maksimal 5 MB dan 500 baris.";
    expect(await periksaFileImpor("soal.csv", Buffer.from("a,b"))).toEqual({ ok: false, pesan });
    expect(await periksaFileImpor("soal.xlsx", Buffer.alloc(5 * 1024 * 1024 + 1))).toEqual({ ok: false, pesan });
    const banyak = await buatXlsx(KOLOM_IMPOR, Array.from({ length: 501 }, () => ["TWK"]));
    expect(await periksaFileImpor("soal.xlsx", banyak)).toEqual({ ok: false, pesan });
  });
});

describe("FR-KON-003/004 Bank Soal & Editor", () => {
  it("FR-KON-004: simpan draf, tayangkan, dan validasi field wajib", async () => {
    const { topikPer } = await siapkanAturanDanTopik(db);
    const topikId = topikPer("TWK")[0].id;
    const kosong = await simpanSoal(adminId, null, { subtes: "TWK", topikId, teks: "<p></p>", pembahasan: "", opsi: opsiTwk() }, false);
    expect(kosong.ok).toBe(false);
    if (!kosong.ok) expect(kosong.galat.map((g) => g.field)).toEqual(["teks", "pembahasan"]);
    const r = await simpanSoal(adminId, null, { subtes: "TWK", topikId, teks: "<p>Soal <script>x</script></p>", pembahasan: "<p>Bahas</p>", opsi: opsiTwk("D") }, false);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const s = await db.soal.findUniqueOrThrow({ where: { id: r.id } });
    expect(s.status).toBe("DRAF");
    expect(s.teks).toBe("<p>Soal </p>");
    await simpanSoal(adminId, r.id, { subtes: "TWK", topikId, teks: "<p>Soal</p>", pembahasan: "<p>Bahas</p>", opsi: opsiTwk("D") }, true);
    expect((await db.soal.findUniqueOrThrow({ where: { id: r.id } })).status).toBe("TAYANG");
  });
  it("FR-KON-004: topik harus sesuai subtes", async () => {
    const { topikPer } = await siapkanAturanDanTopik(db);
    const r = await simpanSoal(adminId, null, { subtes: "TWK", topikId: topikPer("TIU")[0].id, teks: "<p>x</p>", pembahasan: "<p>y</p>", opsi: opsiTwk() }, false);
    expect(r.ok).toBe(false);
  });
  it("FR-KON-004: soal Tayang di paket Tayang tidak bisa dijadikan Draf; hapus hanya jika belum dipakai sesi", async () => {
    const paket = await buatPaketUji(db, "Paket", "GRATIS");
    const soalId = paket.soal[0].soalId;
    const s = await db.soal.findUniqueOrThrow({ where: { id: soalId }, include: { opsi: true } });
    const input = { subtes: s.subtes, topikId: s.topikId, teks: s.teks, pembahasan: s.pembahasan, opsi: s.opsi.map((o) => ({ label: o.label, teks: o.teks, isKunci: o.isKunci })) };
    const r = await simpanSoal(adminId, soalId, input, false);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.galat[0].pesan).toBe("Soal dipakai di paket yang sedang tayang.");
    expect((await hapusSoal(adminId, soalId)).ok).toBe(false);

    const [lepas] = await buatSoalUji(db, "TWK", 1, 999);
    expect((await hapusSoal(adminId, lepas)).ok).toBe(true);
  });
  it("FR-KON-003: filter, pencarian, dan aksi massal", async () => {
    await buatSoalUji(db, "TIU", 3);
    const [twk] = await buatSoalUji(db, "TWK", 1);
    await db.soal.update({ where: { id: twk }, data: { status: "DRAF" } });
    expect((await daftarSoal({ subtes: "TIU" })).total).toBe(3);
    expect((await daftarSoal({ status: "draf" })).baris.map((b) => b.id)).toEqual([twk]);
    expect((await daftarSoal({ q: "× " })).total).toBe(3);
    expect((await daftarSoal({ belumDipakai: true })).total).toBe(4);
    const r = await ubahStatusMassal(adminId, [twk], "TAYANG");
    expect(r.diubah).toBe(1);
    expect((await daftarSoal({ status: "tayang" })).total).toBe(4);
    const b = (await daftarSoal({})).baris[0];
    expect(b.cuplikan.length).toBeLessThanOrEqual(81);
    expect(b).toHaveProperty("dipakai");
  });
});

describe("FR-KON-005 Kelola Paket Tryout", () => {
  it("FR-KON-005: Tayangkan aktif hanya jika jumlah per subtes tepat dan semua soal Tayang", async () => {
    const { aturan } = await siapkanAturanDanTopik(db);
    const twk = await buatSoalUji(db, "TWK", 30);
    const tiu = await buatSoalUji(db, "TIU", 34);
    const tkp = await buatSoalUji(db, "TKP", 45);
    const r = await simpanPaket(adminId, null, { nama: "Tryout A", jenis: "GRATIS", aturanCatId: aturan.id, soal: [...tkp, ...twk, ...tiu].map((soalId) => ({ soalId })) });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const s = await syaratTayang(r.id);
    expect(s.lengkap).toBe(false);
    expect(s.syarat.find((x) => x.label.startsWith("TIU"))).toEqual({ label: "TIU 34/35 soal", terpenuhi: false });
    expect((await tayangkanPaket(adminId, r.id)).ok).toBe(false);

    const [tambahan] = await buatSoalUji(db, "TIU", 1, 500);
    await simpanPaket(adminId, r.id, { nama: "Tryout A", jenis: "GRATIS", aturanCatId: aturan.id, soal: [...twk, ...tiu, tambahan, ...tkp].map((soalId) => ({ soalId })) });
    expect((await syaratTayang(r.id)).lengkap).toBe(true);
    expect((await tayangkanPaket(adminId, r.id)).ok).toBe(true);
    // Urutan soal: TWK, lalu TIU, lalu TKP.
    const ps = await db.paketSoal.findMany({ where: { paketId: r.id }, orderBy: { urutan: "asc" }, include: { soal: true } });
    expect(ps[0].soal.subtes).toBe("TWK");
    expect(ps[30].soal.subtes).toBe("TIU");
    expect(ps[65].soal.subtes).toBe("TKP");
  });
  it("FR-KON-005: paket hanya berisi soal Tayang; nama maks. 80 karakter", async () => {
    const { aturan } = await siapkanAturanDanTopik(db);
    const [s] = await buatSoalUji(db, "TWK", 1);
    await db.soal.update({ where: { id: s }, data: { status: "DRAF" } });
    expect((await simpanPaket(adminId, null, { nama: "X", jenis: "GRATIS", aturanCatId: aturan.id, soal: [{ soalId: s }] })).ok).toBe(false);
    expect((await simpanPaket(adminId, null, { nama: "x".repeat(81), jenis: "GRATIS", aturanCatId: aturan.id, soal: [] })).ok).toBe(false);
  });
  it("FR-KON-005: paket Tayang tidak bisa diubah komposisinya; Duplikat membuat salinan Draf", async () => {
    const p = await buatPaketUji(db, "Asli", "GRATIS");
    await simpanPaket(adminId, p.id, { nama: "Asli Baru", jenis: "PREMIUM", aturanCatId: p.aturanCatId, soal: [] });
    const setelah = await db.paketTryout.findUniqueOrThrow({ where: { id: p.id }, include: { _count: { select: { soal: true } } } });
    expect(setelah._count.soal).toBe(110);
    expect(setelah.jenis).toBe("GRATIS");
    const d = await duplikatPaket(adminId, p.id);
    const salin = await db.paketTryout.findUniqueOrThrow({ where: { id: d.ok ? d.id : "" }, include: { _count: { select: { soal: true } } } });
    expect(salin.status).toBe("DRAF");
    expect(salin.nama).toBe("Salinan Asli Baru");
    expect(salin._count.soal).toBe(110);
  });
  it("FR-KON-005: Contoh Pembahasan hanya untuk paket Gratis; urutan & tarik ke Draf", async () => {
    const { aturan } = await siapkanAturanDanTopik(db);
    const [s] = await buatSoalUji(db, "TWK", 1);
    const r = await simpanPaket(adminId, null, { nama: "Prem", jenis: "PREMIUM", aturanCatId: aturan.id, soal: [{ soalId: s, contohPembahasan: true }] });
    expect((await db.paketSoal.findFirstOrThrow({ where: { paketId: r.ok ? r.id : "" } })).contohPembahasan).toBe(false);
    const a = await buatPaketUji(db, "A", "GRATIS");
    const b = await buatPaketUji(db, "B", "GRATIS");
    await urutkanPaket(adminId, [b.id, a.id]);
    expect((await db.paketTryout.findUniqueOrThrow({ where: { id: b.id } })).urutan).toBe(1);
    await tarikPaket(adminId, a.id);
    expect((await db.paketTryout.findUniqueOrThrow({ where: { id: a.id } })).status).toBe("DRAF");
  });
});

describe("FR-KON-007 Kelola Modul Belajar", () => {
  it("FR-KON-007: slug otomatis & unik, estimasi 200 kata/menit, Draf → Tayang → Draf", async () => {
    const { topikPer } = await siapkanAturanDanTopik(db);
    expect(slugify("Memahami Pancasila: Dasar Negara!")).toBe("memahami-pancasila-dasar-negara");
    const isi = `<p>${"kata ".repeat(450)}</p>`;
    expect(estimasiMenit(isi)).toBe(3);
    const input = { subtes: "TWK", topikId: topikPer("TWK")[0].id, judul: "Pancasila", slug: "pancasila", ringkasan: "Ringkas.", isi };
    const r = await simpanBab(adminId, null, input, true);
    expect(r.ok).toBe(true);
    const bentrok = await simpanBab(adminId, null, { ...input, judul: "Lain" }, false);
    expect(bentrok).toEqual({ ok: false, field: "slug", pesan: "Slug sudah dipakai bab lain." });
    expect((await simpanBab(adminId, null, { ...input, slug: "b", ringkasan: "x".repeat(161) }, false)).ok).toBe(false);
    const bab = await db.babModul.findUniqueOrThrow({ where: { slug: "pancasila" } });
    expect(bab.status).toBe("TAYANG");
    expect(bab.estimasiMenit).toBe(3);
    await tarikBab(adminId, bab.id);
    expect((await db.babModul.findUniqueOrThrow({ where: { id: bab.id } })).status).toBe("DRAF");
  });
});

describe("FR-KON-009 Jadwal Pemeliharaan", () => {
  it("FR-KON-009: durasi 15–120 menit, keterangan maks. 160 karakter", async () => {
    const mulai = dariWita(2027, 3, 6, 2, 0);
    const sekarang = dariWita(2027, 3, 1, 9, 0);
    expect((await jadwalkanPemeliharaan(adminId, { mulai, durasiMenit: 10, keterangan: "x" }, sekarang)).ok).toBe(false);
    expect((await jadwalkanPemeliharaan(adminId, { mulai, durasiMenit: 60, keterangan: "x".repeat(161) }, sekarang)).ok).toBe(false);
    expect((await jadwalkanPemeliharaan(adminId, { mulai, durasiMenit: 60, keterangan: "Pembaruan server" }, sekarang)).ok).toBe(true);
  });
  it("FR-KON-009: jadwal di masa beku SKD → peringatan, bisa tetap dijadwalkan", async () => {
    const mulai = dariWita(2027, 1, 2, 2, 0);
    const sekarang = dariWita(2027, 0, 20, 9, 0);
    const r = await jadwalkanPemeliharaan(adminId, { mulai, durasiMenit: 30, keterangan: "Darurat" }, sekarang);
    expect(r).toEqual({ ok: false, masaBeku: true, pesan: "Jadwal ini berada di masa beku SKD. Lanjutkan hanya untuk perbaikan darurat." });
    expect((await jadwalkanPemeliharaan(adminId, { mulai, durasiMenit: 30, keterangan: "Darurat", paksa: true }, sekarang)).ok).toBe(true);
  });
  it("FR-KON-009: banner sejak 48 jam sebelum mulai, hilang saat dibatalkan", async () => {
    const mulai = dariWita(2027, 3, 6, 2, 0);
    const r = await jadwalkanPemeliharaan(adminId, { mulai, durasiMenit: 60, keterangan: "Pembaruan" }, dariWita(2027, 3, 1, 9, 0));
    expect(await bannerAktif(dariWita(2027, 3, 3, 1, 0))).toBeNull();
    const p = await bannerAktif(dariWita(2027, 3, 4, 3, 0));
    expect(p).not.toBeNull();
    expect(teksBanner(p!)).toBe("Pemeliharaan terjadwal 6 April, 02.00–03.00 WITA. ASN Keren tidak dapat diakses selama itu.");
    expect(tampilkanBanner(p!, dariWita(2027, 3, 6, 3, 1))).toBe(false);
    await batalkanPemeliharaan(adminId, r.ok ? r.id : "");
    expect(await bannerAktif(dariWita(2027, 3, 4, 3, 0))).toBeNull();
  });
  it("FR-KON-009: tryout 100 menit tidak bisa dimulai jika selesainya melewati awal pemeliharaan", () => {
    const p = { mulai: dariWita(2027, 3, 6, 2, 0), durasiMenit: 60, keterangan: "" };
    expect(menghalangiMulai(p, 100, dariWita(2027, 3, 6, 0, 30))).toBe(true);
    expect(menghalangiMulai(p, 100, dariWita(2027, 3, 6, 0, 15))).toBe(false);
    expect(menghalangiMulai(p, 100, dariWita(2027, 3, 6, 3, 0))).toBe(false);
    expect(teksHalangMulai(p)).toBe("Tryout baru dapat dimulai setelah pemeliharaan selesai pukul 03.00 WITA.");
  });
});

describe("FR-KON-001 Dasbor Admin", () => {
  it("FR-KON-001: konversi = Premium Aktif ÷ pengguna terverifikasi, satu desimal; daftar Perlu Tindakan", async () => {
    await buatPeserta({ premiumSampai: dariWita(2099, 0, 1, 23, 59) });
    await buatPeserta();
    await buatPeserta();
    await buatPeserta({ verified: false });
    const [s] = await buatSoalUji(db, "TWK", 1);
    await db.soal.update({ where: { id: s }, data: { status: "DRAF" } });
    await db.transaksiLynk.create({ data: { refId: "R1", messageId: "M1", nominal: 50000, payload: {}, diterimaAt: new Date(Date.now() - 25 * 3_600_000) } });
    const r = await ringkasanAdmin();
    expect(r.total).toBe(4);
    expect(r.premium).toBe(1);
    expect(r.konversi).toBe(33.3);
    expect(r.perluTindakan).toEqual([
      { label: "Soal Draf", jumlah: 1, href: "/admin/soal?status=draf" },
      { label: "Bab modul Draf", jumlah: 0, href: "/admin/modul?status=draf" },
      { label: "Transaksi Belum Diklaim > 24 jam", jumlah: 1, href: "/admin/transaksi?status=belum&lama=1" },
    ]);
    expect(r.pendaftaran).toHaveLength(30);
    expect(r.pendaftaran.at(-1)!.jumlah).toBe(4);
  });
});
