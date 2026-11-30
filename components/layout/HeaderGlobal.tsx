import { ambilSesi } from "@/lib/sesi";
import { HeaderKlien } from "./HeaderKlien";

export async function HeaderGlobal() {
  const s = await ambilSesi();
  // Admin di halaman publik diperlakukan seperti Pengunjung untuk menu, karena tidak memakai fitur peserta.
  const peserta = s && s.user.role === "PESERTA";
  return <HeaderKlien info={peserta ? { masuk: true, nama: s.user.name, premium: s.peran === "PRM" } : { masuk: false }} />;
}
