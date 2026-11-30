import { SidebarAdmin } from "@/components/layout/SidebarAdmin";
import { wajibAdmin } from "@/lib/sesi";

export const metadata = { robots: { index: false, follow: false } };

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  await wajibAdmin();
  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      <SidebarAdmin />
      <main id="konten" className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
