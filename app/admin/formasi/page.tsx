import type { Metadata } from "next";
import { wajibAdmin } from "@/lib/sesi";
import { daftarPeriode } from "@/server/frm/layanan";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { KelolaFormasi } from "./Klien";

export const metadata: Metadata = { title: "Impor Formasi" };

export default async function HalamanFormasiAdmin() {
  await wajibAdmin();
  const periode = await daftarPeriode();
  return (
    <>
      <JudulAdmin judul="Formasi" keterangan="Impor data formasi per periode dari pengumuman resmi." />
      <KelolaFormasi periode={periode.map((p) => ({ id: p.id, nama: p.nama, sumberUrl: p.sumberUrl, aktif: p.aktif, jumlahBaris: p.jumlahBaris, imporAt: p.imporAt?.toISOString() ?? null }))} />
    </>
  );
}
