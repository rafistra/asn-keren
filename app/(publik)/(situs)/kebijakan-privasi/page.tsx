import type { Metadata } from "next";
import { HalamanLegal } from "@/components/layout/HalamanLegal";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

export default function KebijakanPrivasi() {
  return <HalamanLegal nama="kebijakan-privasi" judul="Kebijakan Privasi" />;
}
