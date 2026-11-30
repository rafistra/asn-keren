"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOutIcon, MenuIcon } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand/Logo";
import { ToggleTema } from "@/components/tema/ToggleTema";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { keluar } from "@/server/aut/keluar";
import { cn } from "@/lib/utils";

const MENU = [
  { href: "/admin", label: "Dasbor" },
  { href: "/admin/soal", label: "Bank Soal" },
  { href: "/admin/tryout", label: "Paket Tryout" },
  { href: "/admin/aturan-cat", label: "Aturan CAT" },
  { href: "/admin/modul", label: "Modul Belajar" },
  { href: "/admin/info", label: "Info Rekrutmen" },
  { href: "/admin/formasi", label: "Formasi" },
  { href: "/admin/transaksi", label: "Transaksi" },
  { href: "/admin/pengguna", label: "Pengguna" },
];

function IsiSidebar({ onPilih }: { onPilih?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link href="/admin" className="flex items-center gap-[10px] no-underline" onClick={onPilih}>
        <LogoMark ukuran={32} />
        <span className="flex flex-col">
          <Wordmark />
          <span className="type-caption font-semibold tracking-widest text-text-muted">ADMIN</span>
        </span>
      </Link>
      <nav aria-label="Menu admin" className="flex flex-col gap-1">
        {MENU.map((m) => {
          const a = m.href === "/admin" ? pathname === "/admin" : pathname.startsWith(m.href);
          return (
            <Link
              key={m.href}
              href={m.href}
              onClick={onPilih}
              aria-current={a ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-md px-3 type-small font-medium no-underline",
                a ? "bg-primary text-on-primary" : "text-text hover:bg-muted",
              )}
            >
              {m.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex items-center gap-2">
        <ToggleTema masuk />
        <Button variant="ghost" onClick={() => void keluar()}>
          <LogOutIcon strokeWidth={1.5} aria-hidden /> Keluar
        </Button>
      </div>
    </div>
  );
}

export function SidebarAdmin() {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-surface lg:block">
        <IsiSidebar />
      </aside>
      <div className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-background px-2 lg:hidden">
        <Sheet open={buka} onOpenChange={setBuka}>
          <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Buka menu" />}>
            <MenuIcon className="size-5" strokeWidth={1.5} />
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SheetTitle className="sr-only">Menu admin</SheetTitle>
            <IsiSidebar onPilih={() => setBuka(false)} />
          </SheetContent>
        </Sheet>
        <Wordmark />
      </div>
    </>
  );
}
