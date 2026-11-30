import { isPremium } from "@/lib/waktu";

// Satu-satunya penentu akses konten, mengikuti PRD §1.4. Dipanggil di server.
export type LevelAkses = "PUBLIK" | "PESERTA" | "PREMIUM" | "DRAF";
export type Peran = "PUB" | "GRT" | "PRM" | "ADM";

export type PenggunaAkses = {
  role: string;
  status?: string;
  premiumSampai?: Date | string | null;
} | null | undefined;

export function peranDari(user: PenggunaAkses, sekarang = new Date()): Peran {
  if (!user || user.status === "NONAKTIF") return "PUB";
  if (user.role === "ADMIN") return "ADM";
  const sampai = user.premiumSampai ? new Date(user.premiumSampai) : null;
  return isPremium(sampai, sekarang) ? "PRM" : "GRT";
}

export function bolehAkses(
  user: PenggunaAkses,
  level: LevelAkses,
  opsi: { contohPembahasan?: boolean; sekarang?: Date } = {},
): boolean {
  const peran = peranDari(user, opsi.sekarang);
  switch (level) {
    case "PUBLIK":
      return true;
    case "PESERTA":
      return peran === "GRT" || peran === "PRM";
    case "PREMIUM":
      if (peran === "PRM") return true;
      // Pengecualian §1.4: pembahasan soal Contoh Pembahasan terbuka untuk GRT.
      return peran === "GRT" && opsi.contohPembahasan === true;
    case "DRAF":
      return peran === "ADM";
  }
}
