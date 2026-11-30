import type { Metadata } from "next";
import { HalamanLegal } from "@/components/layout/HalamanLegal";

export const metadata: Metadata = { title: "Syarat & Ketentuan" };

export default function SyaratKetentuan() {
  return <HalamanLegal nama="syarat-ketentuan" judul="Syarat & Ketentuan" />;
}
