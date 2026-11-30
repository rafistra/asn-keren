"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2Icon } from "lucide-react";
import { Banner } from "@/components/pola/Alert";
import { AlertError } from "@/components/pola/AlertError";
import { FieldSandi } from "@/components/aut/FieldSandi";
import { KartuAuth, PemisahAtau } from "@/components/aut/KartuAuth";
import { TombolGoogle } from "@/components/aut/TombolGoogle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { aksiMasuk } from "@/server/aut/aksi";

export function FormMasuk({ next, info, galatGoogle }: { next?: string; info?: string; galatGoogle?: string }) {
  const [galat, setGalat] = useState<string | undefined>();
  const [galatG, setGalatG] = useState(galatGoogle);
  const { register, handleSubmit, watch, resetField, formState } = useForm({ defaultValues: { email: "", sandi: "" } });
  const email = watch("email");
  const sandi = watch("sandi");

  const kirim = handleSubmit(async (v) => {
    setGalat(undefined);
    const r = await aksiMasuk({ ...v, next });
    if (r && !r.ok) {
      setGalat(r.pesan);
      resetField("sandi");
    }
  });

  return (
    <KartuAuth>
      {info ? <Banner jenis="info" className="mb-4">{info}</Banner> : null}
      {galatG ? <AlertError className="mb-4" pesan={galatG} onCobaLagi={() => setGalatG(undefined)} /> : null}
      <h1 className="type-h2">Masuk ke ASN Keren</h1>
      <div className="mt-6">
        <TombolGoogle next={next} asal="/masuk" onGagal={setGalatG} />
      </div>
      <PemisahAtau />
      <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
        {galat ? <Banner jenis="danger">{galat}</Banner> : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required {...register("email")} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="sandi">Kata Sandi</Label>
          <FieldSandi id="sandi" autoComplete="current-password" required {...register("sandi")} />
          <Link href="/lupa-kata-sandi" className="ml-auto inline-flex min-h-11 items-center type-small text-primary">
            Lupa kata sandi?
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={!email || !sandi || formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
          Masuk
        </Button>
      </form>
      <p className="mt-6 text-center type-small text-text-muted">
        Belum punya akun?{" "}
        <Link href={next ? `/daftar?next=${encodeURIComponent(next)}` : "/daftar"} className="font-medium text-primary">
          Daftar
        </Link>
      </p>
    </KartuAuth>
  );
}
