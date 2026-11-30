import type { Metadata } from "next";
import { wajibAdmin } from "@/lib/sesi";
import { daftarPengguna, detailPengguna } from "@/server/aut/admin";
import { halamanDari, Paginasi } from "@/components/pola/Paginasi";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { TabelPengguna, FilterPengguna, PanelPengguna } from "./Klien";

export const metadata: Metadata = { title: "Pengguna" };

type Cari = { q?: string; paket?: string; status?: string; halaman?: string; id?: string };

export default async function HalamanPengguna({ searchParams }: { searchParams: Promise<Cari> }) {
  const s = await wajibAdmin();
  const q = await searchParams;
  const halaman = halamanDari(q.halaman);
  const [{ total, baris }, detail] = await Promise.all([
    daftarPengguna({ q: q.q, paket: q.paket, status: q.status, halaman }),
    q.id ? detailPengguna(q.id) : Promise.resolve(null),
  ]);
  return (
    <>
      <JudulAdmin judul="Pengguna" keterangan={`${total.toLocaleString("id-ID")} pengguna`} />
      <FilterPengguna />
      <TabelPengguna baris={baris.map((b) => ({ ...b, daftar: b.daftar.toISOString() }))} />
      <Paginasi halaman={halaman} total={total} dasar="/admin/pengguna" params={{ q: q.q, paket: q.paket, status: q.status }} />
      <PanelPengguna
        detail={detail ? { ...detail, daftar: detail.daftar.toISOString(), premiumSampai: detail.premiumSampai?.toISOString() ?? null, transaksi: detail.transaksi.map((t) => ({ refId: t.refId, diklaimAt: t.diklaimAt?.toISOString() ?? null })) } : null}
        adminId={s.user.id}
      />
    </>
  );
}
