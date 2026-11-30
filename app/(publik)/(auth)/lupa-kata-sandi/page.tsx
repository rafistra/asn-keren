import type { Metadata } from "next";
import { tokenResetBerlaku } from "@/server/aut/layanan";
import { FormLupaSandi, FormSandiBaru } from "./Form";

export const metadata: Metadata = { title: "Lupa Kata Sandi" };

export default async function HalamanLupaSandi({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const q = await searchParams;
  if (q.token && (await tokenResetBerlaku(q.token))) return <FormSandiBaru token={q.token} />;
  const tidakBerlaku = Boolean(q.error || q.token);
  return <FormLupaSandi tidakBerlaku={tidakBerlaku} />;
}
