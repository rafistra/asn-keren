"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** FR-AUT-009: sesi diakhiri tanpa dialog konfirmasi, lalu ke "/". */
export async function keluar() {
  await auth.api.signOut({ headers: await headers() }).catch(() => {});
  redirect("/");
}
