# syntax=docker/dockerfile:1
# Image produksi ASN Keren: target `app` (Next.js standalone) dan `worker` (tugas terjadwal).

FROM node:24-bookworm-slim AS dasar
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

FROM dasar AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml prisma.config.ts ./
COPY prisma ./prisma
# prisma generate (postinstall) membaca DATABASE_URL dari prisma.config.ts; nilai sementara cukup untuk build.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm build

# ── Aplikasi web ──
FROM node:24-bookworm-slim AS app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
RUN groupadd -r app && useradd -r -g app app && mkdir -p /data/uploads && chown app:app /data/uploads
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
COPY --from=build --chown=app:app /app/content ./content
USER app
EXPOSE 3000
CMD ["node", "server.js"]

# ── Worker tugas terjadwal (dan perintah migrasi/seed) ──
FROM deps AS worker
ENV NODE_ENV=production
# Folder unggahan dengan pemilik yang sama seperti image app, agar volume `uploads` tetap bisa ditulis app
# meskipun worker yang pertama kali memasangnya (dipakai `pnpm impor-konten`).
RUN groupadd -r app && useradd -r -g app app && mkdir -p /data/uploads && chown app:app /data/uploads
COPY . .
CMD ["pnpm", "worker"]
