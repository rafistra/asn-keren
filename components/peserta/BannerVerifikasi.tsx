import { Banner } from "@/components/pola/Alert";
import { TombolKirimUlangRingkas } from "./TombolKirimUlangRingkas";

/** RB-AUT-002: pengganti tombol Mulai/Klaim untuk akun belum terverifikasi. */
export function BannerVerifikasi({ className }: { className?: string }) {
  return (
    <Banner jenis="warning" className={className} aksi={<TombolKirimUlangRingkas />}>
      Verifikasi email Anda untuk melanjutkan.
    </Banner>
  );
}
