"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ToggleTema } from "@/components/tema/ToggleTema";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { keluar } from "@/server/aut/keluar";
import { cn } from "@/lib/utils";

type Menu = { href: string; label: string };

const MENU_PUBLIK: Menu[] = [
  { href: "/info", label: "Info Rekrutmen" },
  { href: "/formasi", label: "Cek Formasi" },
  { href: "/paket", label: "Paket" },
];

const MENU_PESERTA: Menu[] = [
  { href: "/dasbor", label: "Dasbor" },
  { href: "/tryout", label: "Tryout" },
  { href: "/belajar", label: "Belajar" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/info", label: "Info Rekrutmen" },
  { href: "/formasi", label: "Cek Formasi" },
];

function aktif(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export type InfoHeader = { masuk: boolean; nama?: string; premium?: boolean };

/** FR-BRD-005: header global sticky di halaman publik dan peserta. */
export function HeaderKlien({ info }: { info: InfoHeader }) {
  const pathname = usePathname();
  const [laci, setLaci] = useState(false);
  const menu = info.masuk ? MENU_PESERTA : MENU_PUBLIK;
  const inisial = (info.nama ?? "?").trim().charAt(0).toUpperCase();

  const tautan = (m: Menu, vertikal = false) => {
    const a = aktif(pathname, m.href);
    return (
      <Link
        key={m.href}
        href={m.href}
        aria-current={a ? "page" : undefined}
        onClick={() => setLaci(false)}
        className={cn(
          "inline-flex min-h-11 items-center type-small font-medium no-underline hover:text-primary",
          a ? "text-primary underline decoration-2 underline-offset-[10px]" : "text-text",
          vertikal && "w-full px-2 underline-offset-4",
        )}
      >
        {m.label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-content items-center gap-4 px-4 md:px-6">
        <Logo href={info.masuk ? "/dasbor" : "/"} />
        <nav aria-label="Menu utama" className="ml-6 hidden items-center gap-6 lg:flex">
          {menu.map((m) => tautan(m))}
        </nav>
        <span className="flex-1" />
        <ToggleTema masuk={info.masuk} />
        {info.masuk ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Menu akun"
                  className="relative inline-flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              }
            >
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary type-small font-semibold text-on-primary">
                {inisial}
              </span>
              {info.premium ? (
                <span className="absolute -right-1 -bottom-0.5 rounded-sm bg-accent px-1 text-[10px] leading-4 font-semibold text-on-signal">
                  Premium
                </span>
              ) : null}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuItem className="min-h-11" render={<Link href="/akun" />}>
                Akun Saya
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-11" render={<Link href="/paket" />}>
                Paket Saya
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="min-h-11" onClick={() => void keluar()}>
                Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/masuk" className={buttonVariants({ variant: "outline" })}>
              Masuk
            </Link>
            <Link href="/daftar" className={buttonVariants()}>
              Daftar Gratis
            </Link>
          </div>
        )}
        <Sheet open={laci} onOpenChange={setLaci}>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu" />}>
            <MenuIcon className="size-5" strokeWidth={1.5} />
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav aria-label="Menu utama" className="flex flex-col gap-1 px-4">
              {menu.map((m) => tautan(m, true))}
              {!info.masuk ? (
                <div className="mt-4 flex flex-col gap-2">
                  <Link href="/masuk" onClick={() => setLaci(false)} className={buttonVariants({ variant: "outline" })}>
                    Masuk
                  </Link>
                  <Link href="/daftar" onClick={() => setLaci(false)} className={buttonVariants()}>
                    Daftar Gratis
                  </Link>
                </div>
              ) : null}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
