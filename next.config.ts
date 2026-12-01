import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components dimatikan: hampir semua halaman bergantung pada sesi (lihat docs/KEPUTUSAN.md).
  cacheComponents: false,
  // Server e2e memakai folder build terpisah agar bisa berjalan bersama `pnpm dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  output: "standalone",
  // Dev server boleh diakses lewat Cloudflare Quick Tunnel (`pnpm tunnel`). Hanya berlaku di `next dev`.
  allowedDevOrigins: ["*.trycloudflare.com"],
  // Dokumen legal dibaca dari content/ saat runtime.
  outputFileTracingIncludes: { "/*": ["./content/**/*"] },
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
