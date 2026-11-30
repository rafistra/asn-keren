import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { IkonGembok } from "./Lencana";

/** Konten level Premium untuk GRT (PRD §1.4): gembok + satu tombol "Buka Paket Premium". */
export function PanelTerkunci({ pesan, className }: { pesan: string; className?: string }) {
  return (
    <div className={`flex flex-col items-start gap-3 rounded-md border border-accent bg-surface p-4 md:p-6 ${className ?? ""}`}>
      <p className="flex items-center gap-2 font-medium">
        <IkonGembok className="size-5 text-accent" />
        {pesan}
      </p>
      <Link href="/paket" className={buttonVariants()}>
        Buka Paket Premium
      </Link>
    </div>
  );
}
