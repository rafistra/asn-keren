import { cookies } from "next/headers";

/** Toast yang muncul setelah redirect (mis. "Kata sandi berhasil diubah. Silakan masuk."). */
export async function setFlash(pesan: string, jenis: "sukses" | "info" = "sukses") {
  (await cookies()).set("flash", encodeURIComponent(JSON.stringify({ pesan, jenis })), {
    path: "/",
    maxAge: 60,
    sameSite: "lax",
  });
}
