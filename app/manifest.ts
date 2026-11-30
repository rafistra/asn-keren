import type { MetadataRoute } from "next";

// NFR-006: dapat dipasang sebagai PWA.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ASN Keren · Tryout SKD CPNS",
    short_name: "ASN Keren",
    start_url: "/dasbor",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1d4ed8",
    lang: "id",
    icons: [{ src: "/brand/asn-keren-ikon-aplikasi.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
