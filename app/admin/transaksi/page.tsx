import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatRupiah } from "@/lib/format";
import { wajibAdmin } from "@/lib/sesi";
import { ambilPengaturan, daftarTransaksi, ringkasanTransaksi } from "@/server/pkt/layanan";
import { JudulAdmin } from "@/components/layout/JudulAdmin";
import { halamanDari, Paginasi } from "@/components/pola/Paginasi";
import { cn } from "@/lib/utils";
import { FilterTransaksi, FormPengaturan, PanelTransaksi, TabelTransaksi } from "./Klien";

export const metadata: Metadata = { title: "Transaksi & Klaim" };

type Cari = { tab?: string; q?: string; status?: string; lama?: string; halaman?: string; id?: string };

export default async function HalamanTransaksi({ searchParams }: { searchParams: Promise<Cari> }) {
  await wajibAdmin();
  const q = await searchParams;
  const tab = q.tab === "pengaturan" ? "pengaturan" : "transaksi";
  const kelasTab = (a: boolean) => cn("inline-flex min-h-11 items-center border-b-2 px-4 type-small font-medium no-underline", a ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text");
  const nav = (
    <nav className="mb-6 flex border-b border-border" aria-label="Tab transaksi">
      <Link href="/admin/transaksi" className={kelasTab(tab === "transaksi")} aria-current={tab === "transaksi" ? "page" : undefined}>
        Transaksi
      </Link>
      <Link href="/admin/transaksi?tab=pengaturan" className={kelasTab(tab === "pengaturan")} aria-current={tab === "pengaturan" ? "page" : undefined}>
        Pengaturan
      </Link>
    </nav>
  );
  if (tab === "pengaturan") {
    const p = await ambilPengaturan();
    return (
      <>
        <JudulAdmin judul="Transaksi & Klaim" />
        {nav}
        <FormPengaturan awal={{ harga: p.harga, urlProdukLynk: p.urlProdukLynk }} />
      </>
    );
  }
  const halaman = halamanDari(q.halaman);
  const [r, data, detail] = await Promise.all([
    ringkasanTransaksi(),
    daftarTransaksi({ q: q.q, status: q.status, lama: q.lama === "1", halaman }),
    q.id ? db.transaksiLynk.findUnique({ where: { id: q.id }, include: { diklaimOleh: { select: { email: true } } } }) : Promise.resolve(null),
  ]);
  return (
    <>
      <JudulAdmin judul="Transaksi & Klaim" />
      {nav}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          ["Transaksi bulan ini", r.bulanIni.toLocaleString("id-ID")],
          ["Belum diklaim > 24 jam", r.lama.toLocaleString("id-ID")],
          ["Total nominal bulan ini", formatRupiah(r.nominal)],
        ].map(([l, v]) => (
          <div key={l} className="rounded-md border border-border bg-surface p-4">
            <p className="type-small text-text-muted">{l}</p>
            <p className="mt-1 type-h2 tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      <FilterTransaksi />
      <TabelTransaksi
        baris={data.baris.map((b) => ({
          id: b.id,
          refId: b.refId,
          nominal: b.nominal,
          diterimaAt: b.diterimaAt.toISOString(),
          status: b.status,
          email: b.diklaimOleh?.email ?? null,
          diklaimAt: b.diklaimAt?.toISOString() ?? null,
        }))}
      />
      <Paginasi halaman={halaman} total={data.total} dasar="/admin/transaksi" params={{ q: q.q, status: q.status, lama: q.lama }} />
      <PanelTransaksi
        detail={
          detail
            ? {
                id: detail.id,
                refId: detail.refId,
                nominal: detail.nominal,
                messageId: detail.messageId,
                diterimaAt: detail.diterimaAt.toISOString(),
                status: detail.status,
                email: detail.diklaimOleh?.email ?? null,
                diklaimAt: detail.diklaimAt?.toISOString() ?? null,
                payload: JSON.stringify(detail.payload, null, 2),
              }
            : null
        }
      />
    </>
  );
}
