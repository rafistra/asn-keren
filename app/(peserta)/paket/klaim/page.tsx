import type { Metadata } from "next";
import { wajibPeserta } from "@/lib/sesi";
import { env } from "@/lib/env";
import { ambilPengaturan, klaimTerkunci } from "@/server/pkt/layanan";
import { KartuAuth } from "@/components/aut/KartuAuth";
import { BannerVerifikasi } from "@/components/peserta/BannerVerifikasi";
import { TombolBeliLynk } from "@/components/peserta/TombolBeliLynk";
import { FormKlaim } from "./FormKlaim";

export const metadata: Metadata = { title: "Klaim Paket Premium" };

/**
 * TODO(FR-PKT-004, Lampiran F no. 1): ganti ilustrasi ini dengan tangkapan layar email bukti Lynk.id
 * yang menyorot lokasi nomor transaksi, setelah transaksi uji dilakukan.
 */
function ContohEmail() {
  return (
    <figure className="flex flex-col gap-2 rounded-md border border-dashed border-text-muted bg-surface p-4">
      <div aria-hidden className="flex flex-col gap-2 rounded-sm border border-border bg-background p-3 type-caption">
        <span className="font-semibold">Bukti Pembayaran · Lynk.id</span>
        <span className="text-text-muted">Paket Premium ASN Keren · Rp50.000</span>
        <span className="rounded-sm bg-warning/15 px-2 py-1 outline-2 outline-warning">
          Nomor Transaksi: <span className="type-code">LYNK-8F2K19QX</span>
        </span>
      </div>
      <figcaption className="type-small text-text-muted">Contoh letak nomor transaksi di email bukti pembayaran.</figcaption>
    </figure>
  );
}

export default async function HalamanKlaim() {
  const s = await wajibPeserta("/paket/klaim");
  const [terkunci, peng] = await Promise.all([klaimTerkunci(s.user.id), ambilPengaturan()]);
  return (
    <div className="flex flex-1 justify-center px-4 py-12">
      <KartuAuth lebar={480} className="flex flex-col gap-5 bg-background">
        <div className="flex flex-col gap-1">
          <h1 className="type-h2">Klaim Paket Premium</h1>
          <p className="text-text-muted">Masukkan nomor transaksi dari email bukti pembayaran Lynk.id.</p>
        </div>
        <ContohEmail />
        {s.user.emailVerified ? <FormKlaim terkunciAwal={terkunci} /> : <BannerVerifikasi />}
        <div className="flex flex-col gap-1 border-t border-border pt-4 type-small text-text-muted">
          <span className="flex flex-wrap items-center gap-1">
            Belum membeli? <TombolBeliLynk url={peng.urlProdukLynk} variant="link" className="h-auto px-0 type-small" />
          </span>
          <span>
            Butuh bantuan? Hubungi{" "}
            <a href={`mailto:${env.EMAIL_BANTUAN}`} className="font-semibold text-primary">
              {env.EMAIL_BANTUAN}
            </a>
          </span>
        </div>
      </KartuAuth>
    </div>
  );
}
