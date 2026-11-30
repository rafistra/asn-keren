import { HeaderRingkas } from "@/components/layout/HeaderRingkas";
import { BannerPemeliharaan } from "@/components/layout/BannerPemeliharaan";

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderRingkas />
      <BannerPemeliharaan />
      <main id="konten" className="flex flex-1 flex-col items-center px-4 py-10">
        {children}
      </main>
    </>
  );
}
