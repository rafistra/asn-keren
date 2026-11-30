import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { PESAN } from "@/lib/pesan";

// Tujuan callback Better Auth setelah tautan verifikasi dibuka (FR-AUT-003).
export async function GET(req: NextRequest) {
  const galat = req.nextUrl.searchParams.get("error");
  if (galat) return NextResponse.redirect(`${env.APP_URL}/verifikasi-email?status=tidak-berlaku`);
  const res = NextResponse.redirect(`${env.APP_URL}/dasbor`);
  res.cookies.set("flash", encodeURIComponent(JSON.stringify({ pesan: PESAN.verifikasiBerhasil, jenis: "sukses" })), {
    path: "/",
    maxAge: 60,
    sameSite: "lax",
  });
  return res;
}
