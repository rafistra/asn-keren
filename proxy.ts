import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Hanya pengarah optimistis. Batas keamanan ada di setiap halaman, Server Action, dan Route Handler.
const RUTE_PESERTA = ["/dasbor", "/tryout", "/hasil", "/riwayat", "/belajar", "/akun", "/paket/klaim"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const perluMasuk = RUTE_PESERTA.some((r) => pathname === r || pathname.startsWith(r + "/"));
  if (perluMasuk && !getSessionCookie(request)) {
    const url = new URL("/masuk", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dasbor/:path*", "/tryout/:path*", "/hasil/:path*", "/riwayat/:path*", "/belajar/:path*", "/akun/:path*", "/paket/klaim"],
};
