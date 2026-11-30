import Link from "next/link";
import { SearchXIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { StateKosong } from "@/components/pola/StateKosong";

// FR-AUT-012: 404 tanpa petunjuk bahwa backoffice ada.
export default function TidakDitemukan() {
  return (
    <main className="flex flex-1 items-center justify-center">
      <StateKosong
        ikon={SearchXIcon}
        judul="Halaman tidak ditemukan"
        subjudul="Alamat yang Anda buka tidak tersedia."
        aksi={
          <Link href="/" className={buttonVariants()}>
            Ke Beranda
          </Link>
        }
      />
    </main>
  );
}
