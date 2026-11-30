import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MailIcon } from "lucide-react";
import { KartuAuth } from "@/components/aut/KartuAuth";
import { TombolKirimUlang } from "@/components/aut/TombolKirimUlang";
import { ambilSesi } from "@/lib/sesi";
import { PESAN } from "@/lib/pesan";
import { aksiGantiEmail } from "@/server/aut/aksi";

export const metadata: Metadata = { title: "Verifikasi Email" };

export default async function HalamanVerifikasi({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const s = await ambilSesi();
  if (s?.user.emailVerified) redirect(s.user.role === "ADMIN" ? "/admin" : "/dasbor");
  const tidakBerlaku = status === "tidak-berlaku";
  if (!s && !tidakBerlaku) redirect("/masuk?next=/verifikasi-email");

  return (
    <KartuAuth className="flex flex-col items-center gap-4 text-center">
      <MailIcon className="size-12 text-primary" strokeWidth={1.5} aria-hidden />
      <h1 className="type-h2">{tidakBerlaku ? PESAN.verifikasiTidakBerlaku : "Periksa Email Anda"}</h1>
      {s ? (
        <p>
          Kami mengirim tautan verifikasi ke <strong className="break-all">{s.user.email}</strong>
        </p>
      ) : (
        <p>Masukkan email akun Anda untuk menerima tautan verifikasi baru.</p>
      )}
      <p className="type-small text-text-muted">Tidak menerima email? Periksa folder spam.</p>
      <TombolKirimUlang perluEmail={!s} />
      {s ? (
        <form action={aksiGantiEmail}>
          <button type="submit" className="inline-flex min-h-11 items-center type-small font-medium text-primary underline-offset-4 hover:underline">
            Ganti email
          </button>
        </form>
      ) : null}
    </KartuAuth>
  );
}
