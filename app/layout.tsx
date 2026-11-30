import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FlashToast } from "@/components/pola/FlashToast";
import { SKRIP_TEMA, ENUM_KE_TEMA } from "@/components/tema/skrip-tema";
import { ambilSesi } from "@/lib/sesi";
import { env } from "@/lib/env";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-plus-jakarta", subsets: ["latin"], weight: ["700", "800"], display: "swap" });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "600"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(env.APP_URL),
  title: { default: "ASN Keren · Tryout SKD CPNS", template: "%s · ASN Keren" },
  description: "Latihan SKD CPNS dengan simulasi CAT seperti tes asli: TWK, TIU, dan TKP lengkap dengan timer, penilaian, dan passing grade terbaru.",
  icons: { icon: "/brand/asn-keren-favicon.svg", apple: "/brand/asn-keren-ikon-aplikasi.svg" },
  applicationName: "ASN Keren",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sesi = await ambilSesi();
  const temaAkun = sesi ? ENUM_KE_TEMA[sesi.user.preferensiTema] : undefined;
  return (
    <html
      lang="id"
      data-tema-akun={temaAkun}
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        {/* Skrip sinkron di <head> agar tema benar sebelum render pertama (tanpa kilatan). */}
        <script dangerouslySetInnerHTML={{ __html: SKRIP_TEMA }} />
      </head>
      <body className="flex min-h-full flex-col">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
        <Suspense>
          <FlashToast />
        </Suspense>
      </body>
    </html>
  );
}
