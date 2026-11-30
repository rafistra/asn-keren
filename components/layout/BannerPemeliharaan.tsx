import { Banner } from "@/components/pola/Alert";
import { teksBanner } from "@/lib/pemeliharaan";
import { bannerAktif } from "@/server/kon/pemeliharaan";

/** FR-KON-009: banner --color-info sejak 48 jam sebelum pemeliharaan. */
export async function BannerPemeliharaan() {
  const p = await bannerAktif();
  if (!p) return null;
  return (
    <div className="mx-auto w-full max-w-content px-4 pt-4 md:px-6">
      <Banner jenis="info">{teksBanner(p)}</Banner>
    </div>
  );
}
