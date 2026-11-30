import nodemailer, { type Transporter } from "nodemailer";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

type Pesan = { kepada: string; subjek: string; html: string; teks: string };

let transporter: Transporter | null = null;
function transport() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

/** Untuk test: buang transport tersimpan agar konfigurasi SMTP dibaca ulang. */
export function aturUlangTransport() {
  transporter = null;
}

async function kirimLangsung(p: Pesan) {
  await transport().sendMail({ from: env.EMAIL_FROM, to: p.kepada, subject: p.subjek, html: p.html, text: p.teks });
}

/** Jeda percobaan ulang setelah gagal ke-1, ke-2, ke-3 (Lampiran C PRD). */
export const JEDA_ULANG_MENIT = [1, 5, 15];

/**
 * Kirim email. Jika gagal, dimasukkan ke antrean dan dicoba ulang oleh worker
 * 3 kali (1, 5, 15 menit), lalu dicatat sebagai GAGAL.
 */
export async function kirimEmail(p: Pesan): Promise<boolean> {
  try {
    await kirimLangsung(p);
    return true;
  } catch (e) {
    await db.emailKeluar.create({
      data: {
        ...p,
        percobaan: 1,
        berikutnya: new Date(Date.now() + JEDA_ULANG_MENIT[0] * 60_000),
        galat: String(e).slice(0, 500),
      },
    });
    console.error("[email] gagal kirim, masuk antrean ulang:", p.subjek, String(e));
    return false;
  }
}

/** Dipanggil worker: coba ulang email yang jatuh tempo. */
export async function prosesAntreanEmail(sekarang = new Date()) {
  const antre = await db.emailKeluar.findMany({
    where: { status: "MENUNGGU", berikutnya: { lte: sekarang } },
    take: 50,
  });
  for (const e of antre) {
    try {
      await kirimLangsung({ kepada: e.kepada, subjek: e.subjek, html: e.html, teks: e.teks });
      await db.emailKeluar.update({ where: { id: e.id }, data: { status: "TERKIRIM" } });
    } catch (err) {
      const ke = e.percobaan + 1; // percobaan pertama = kiriman awal
      const ulangKe = ke - 1; // sudah berapa kali dicoba ulang
      if (ulangKe >= JEDA_ULANG_MENIT.length) {
        await db.emailKeluar.update({ where: { id: e.id }, data: { status: "GAGAL", percobaan: ke, galat: String(err).slice(0, 500) } });
        console.error("[email] gagal permanen:", e.id, e.subjek);
      } else {
        await db.emailKeluar.update({
          where: { id: e.id },
          data: {
            percobaan: ke,
            berikutnya: new Date(sekarang.getTime() + JEDA_ULANG_MENIT[ulangKe] * 60_000),
            galat: String(err).slice(0, 500),
          },
        });
      }
    }
  }
  return antre.length;
}

// ───────────── Templat ─────────────

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

// Email klien tidak mendukung CSS variable, sehingga warna token ditulis langsung di sini.
function templat(judul: string, paragraf: string[], tombol: { label: string; url: string }) {
  const html = `<!doctype html><html lang="id"><body style="margin:0;background:#f8fafc;font-family:Inter,Arial,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px"><tr><td style="padding:32px">
<p style="margin:0 0 24px;font-weight:800;font-size:20px">ASN <span style="color:#1d4ed8">Keren</span></p>
<h1 style="margin:0 0 16px;font-size:22px">${escape(judul)}</h1>
${paragraf.map((p) => `<p style="margin:0 0 16px;line-height:24px">${escape(p)}</p>`).join("")}
<p style="margin:24px 0"><a href="${escape(tombol.url)}" style="display:inline-block;background:#1d4ed8;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">${escape(tombol.label)}</a></p>
<p style="margin:0;font-size:12px;color:#475569">Jika tombol tidak berfungsi, salin tautan ini ke browser: ${escape(tombol.url)}</p>
</td></tr></table>
<p style="font-size:12px;color:#475569;margin-top:16px">ASN Keren tidak berafiliasi dengan BKN atau KemenPAN-RB.</p>
</td></tr></table></body></html>`;
  const teks = [judul, "", ...paragraf, "", `${tombol.label}: ${tombol.url}`].join("\n");
  return { html, teks };
}

export function emailVerifikasi(kepada: string, nama: string, url: string): Pesan {
  return {
    kepada,
    subjek: "Verifikasi email akun ASN Keren Anda",
    ...templat(
      "Verifikasi email akun ASN Keren Anda",
      [`Halo ${nama},`, "Tekan tombol di bawah untuk memverifikasi email Anda. Tautan ini berlaku 24 jam dan hanya bisa dipakai sekali."],
      { label: "Verifikasi Email", url },
    ),
  };
}

export function emailResetSandi(kepada: string, nama: string, url: string): Pesan {
  return {
    kepada,
    subjek: "Atur ulang kata sandi ASN Keren",
    ...templat(
      "Atur ulang kata sandi",
      [`Halo ${nama},`, "Kami menerima permintaan untuk membuat kata sandi baru. Tautan ini berlaku 60 menit dan hanya bisa dipakai sekali. Abaikan email ini jika Anda tidak memintanya."],
      { label: "Buat Kata Sandi Baru", url },
    ),
  };
}

export function emailPengingatMasaAktif(kepada: string, nama: string, sisa: number, tanggal: string): Pesan {
  const subjek = `Paket Premium ASN Keren berakhir dalam ${sisa} hari`;
  return {
    kepada,
    subjek,
    ...templat(
      subjek,
      [`Halo ${nama},`, `Paket Premium Anda aktif sampai ${tanggal}. Perpanjang agar akses ke tryout premium, pembahasan lengkap, dan modul belajar tidak terputus.`],
      { label: "Perpanjang Sekarang", url: `${env.APP_URL}/paket` },
    ),
  };
}
