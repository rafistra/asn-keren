import { SkeletonBaris } from "@/components/pola/Kerangka";
import { Skeleton } from "@/components/ui/skeleton";

/** §2.4: hasil formasi dimuat dengan skeleton baris tabel. */
export default function MemuatFormasi() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-10 md:px-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-40 w-full rounded-lg" />
      <SkeletonBaris jumlah={8} />
    </div>
  );
}
