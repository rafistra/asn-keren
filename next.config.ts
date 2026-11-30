import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components dimatikan: hampir semua halaman bergantung pada sesi (lihat docs/KEPUTUSAN.md).
  cacheComponents: false,
  output: "standalone",
  serverExternalPackages: ["@node-rs/argon2", "exceljs", "sanitize-html"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: { bodySizeLimit: "21mb" },
  },
};

export default nextConfig;
