import { Skeleton } from "@/components/ui/skeleton";

/** §2.4: dasbor dimuat dengan skeleton yang mengikuti bentuk kartu. */
export default function MemuatDasbor() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8 md:px-6" aria-busy="true" aria-label="Memuat dasbor">
      <Skeleton className="h-8 w-48" />
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex flex-1 flex-col gap-6">
          <Skeleton className="h-56 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
        <div className="flex w-full flex-col gap-6 lg:w-80">
          <Skeleton className="h-44 w-full rounded-lg" />
          <Skeleton className="h-36 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
