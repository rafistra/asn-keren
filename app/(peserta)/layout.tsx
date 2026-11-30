import { HeaderGlobal } from "@/components/layout/HeaderGlobal";
import { Footer } from "@/components/layout/Footer";
import { BannerPemeliharaan } from "@/components/layout/BannerPemeliharaan";

export default function LayoutPeserta({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderGlobal />
      <BannerPemeliharaan />
      <main id="konten" className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </>
  );
}
