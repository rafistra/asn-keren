// Semua konfigurasi dari environment (CLAUDE.md §13). Tidak ada domain yang di-hardcode.
function opsional(nama: string, bawaan = ""): string {
  return process.env[nama] ?? bawaan;
}

export const env = {
  get DATABASE_URL() {
    return opsional("DATABASE_URL");
  },
  get APP_URL() {
    return opsional("APP_URL", "http://localhost:3000").replace(/\/$/, "");
  },
  /** Origin tambahan yang dipercaya Better Auth, dipisah koma. Mis. `https://*.trycloudflare.com` untuk `pnpm tunnel`. */
  get AUTH_TRUSTED_ORIGINS() {
    return opsional("AUTH_TRUSTED_ORIGINS")
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
  },
  get APP_TIMEZONE() {
    return opsional("APP_TIMEZONE", "Asia/Makassar");
  },
  get BETTER_AUTH_SECRET() {
    return opsional("BETTER_AUTH_SECRET", "rahasia-pengembangan-jangan-dipakai-di-produksi");
  },
  get GOOGLE_CLIENT_ID() {
    return opsional("GOOGLE_CLIENT_ID");
  },
  get GOOGLE_CLIENT_SECRET() {
    return opsional("GOOGLE_CLIENT_SECRET");
  },
  get SMTP_HOST() {
    return opsional("SMTP_HOST", "localhost");
  },
  get SMTP_PORT() {
    return Number(opsional("SMTP_PORT", "1025"));
  },
  get SMTP_USER() {
    return opsional("SMTP_USER");
  },
  get SMTP_PASS() {
    return opsional("SMTP_PASS");
  },
  get EMAIL_FROM() {
    return opsional("EMAIL_FROM", "ASN Keren <noreply@localhost>");
  },
  get EMAIL_BANTUAN() {
    return opsional("EMAIL_BANTUAN", "bantuan@localhost");
  },
  get EMAIL_PRIVASI() {
    return opsional("EMAIL_PRIVASI", "privasi@localhost");
  },
  get LYNK_MERCHANT_KEY() {
    return opsional("LYNK_MERCHANT_KEY");
  },
  get UPLOAD_DIR() {
    return opsional("UPLOAD_DIR", "./uploads");
  },
};

export const googleAktif = () => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
