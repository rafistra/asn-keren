import type { Metadata } from "next";
import { wajibPeserta } from "@/lib/sesi";
import { daftarPerangkat, punyaKataSandi } from "@/server/aut/layanan";
import { ENUM_KE_TEMA } from "@/components/tema/skrip-tema";
import { TabAkun } from "./TabAkun";

export const metadata: Metadata = { title: "Akun Saya" };

const TAB = ["profil", "keamanan", "perangkat"] as const;

export default async function HalamanAkun({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const s = await wajibPeserta("/akun" + (tab ? `?tab=${tab}` : ""));
  const aktif = (TAB as readonly string[]).includes(tab ?? "") ? (tab as (typeof TAB)[number]) : "profil";
  const [adaSandi, perangkat] = await Promise.all([punyaKataSandi(s.user.id), daftarPerangkat(s.user.id, s.session.id)]);
  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-8 md:px-6">
      <h1 className="type-h1">Akun Saya</h1>
      <TabAkun
        tabAwal={aktif}
        nama={s.user.name}
        email={s.user.email}
        tema={ENUM_KE_TEMA[s.user.preferensiTema]}
        adaSandi={adaSandi}
        perangkat={perangkat.map((p) => ({ ...p, lastActiveAt: p.lastActiveAt.toISOString() }))}
      />
    </div>
  );
}
