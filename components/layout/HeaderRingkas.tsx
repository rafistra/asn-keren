import { Logo } from "@/components/brand/Logo";
import { ToggleTema } from "@/components/tema/ToggleTema";

/** Header publik versi ringkas untuk halaman autentikasi (wireframe /masuk). */
export function HeaderRingkas() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4 md:px-6">
        <Logo href="/" />
        <ToggleTema masuk={false} />
      </div>
    </header>
  );
}
