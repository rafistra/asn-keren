import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Integrasi webhook Lynk.id (FR-PKT-003, CLAUDE.md §10).
 *
 * TODO(Lampiran F no. 1): struktur payload webhook Lynk.id BELUM dipastikan.
 * Lakukan satu transaksi uji, simpan payload aslinya ke tests/fixtures/lynk-webhook.json
 * (hapus "_catatan"), lalu sesuaikan HANYA fungsi `parseLynkPayload()` di bawah.
 * Semua pemetaan field dari payload ada di fungsi ini.
 */
export type TransaksiMasuk = { refId: string; nominal: number; messageId: string };

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});

export function parseLynkPayload(payload: unknown): TransaksiMasuk | null {
  // Perkiraan bentuk: { data: { message_data: { refId, totals: { grandTotal } }, message_id } }
  const data = obj(obj(payload).data);
  const md = obj(data.message_data);
  const refId = md.refId ?? md.ref_id;
  const nominal = obj(md.totals).grandTotal ?? md.grandTotal;
  const messageId = data.message_id ?? obj(payload).message_id;
  if (typeof refId !== "string" || !refId.trim()) return null;
  if (typeof messageId !== "string" || !messageId.trim()) return null;
  const n = typeof nominal === "string" ? Number(nominal) : nominal;
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  return { refId: refId.trim(), nominal: Math.round(n), messageId: messageId.trim() };
}

/** Signature = SHA-256 hex dari amount + refId + message_id + merchant key (NFR-003). */
export function hitungSignature(t: TransaksiMasuk, kunci: string) {
  return createHash("sha256").update(`${t.nominal}${t.refId}${t.messageId}${kunci}`).digest("hex");
}

/** Dibandingkan dengan constant-time compare agar tidak membocorkan informasi lewat waktu respons. */
export function signatureValid(header: string | null, t: TransaksiMasuk, kunci: string) {
  if (!header || !kunci) return false;
  const harap = Buffer.from(hitungSignature(t, kunci), "utf8");
  const dapat = Buffer.from(header.trim().toLowerCase(), "utf8");
  if (harap.length !== dapat.length) {
    // Tetap jalankan perbandingan dengan panjang sama agar waktu tidak bergantung panjang input.
    timingSafeEqual(harap, harap);
    return false;
  }
  return timingSafeEqual(harap, dapat);
}
