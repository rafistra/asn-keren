import { Skeleton } from "@/components/ui/skeleton";

/** §2.4 state memuat: skeleton mengikuti bentuk konten. */
export function SkeletonKartu({ jumlah = 3 }: { jumlah?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Memuat">
      {Array.from({ length: jumlah }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-md border border-border p-6">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-11 w-28" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonBaris({ jumlah = 8 }: { jumlah?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Memuat">
      {Array.from({ length: jumlah }).map((_, i) => (
        <Skeleton key={i} className="h-11 w-full" />
      ))}
    </div>
  );
}
