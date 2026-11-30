"use client";

import Link from "next/link";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, Loader2Icon } from "lucide-react";
import { Banner } from "@/components/pola/Alert";
import { AlertError } from "@/components/pola/AlertError";
import { FieldSandi } from "@/components/aut/FieldSandi";
import { KartuAuth, PemisahAtau } from "@/components/aut/KartuAuth";
import { TombolGoogle } from "@/components/aut/TombolGoogle";
import { Button } from "@/components/ui/button";
import { KotakCentang as Checkbox } from "@/components/pola/KotakCentang";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PESAN_SANDI, sandiValid, skemaDaftar, type InputDaftar } from "@/lib/validasi/aut";
import { aksiDaftar } from "@/server/aut/aksi";
import { cn } from "@/lib/utils";

export function PesanField({ id, pesan }: { id: string; pesan?: string }) {
  if (!pesan) return null;
  return (
    <p id={id} className="type-small text-danger" role="alert">
      {pesan}
    </p>
  );
}

export function FormDaftar({ next, galatGoogle, info }: { next?: string; galatGoogle?: string; info?: string }) {
  const [galatServer, setGalatServer] = useState<string | undefined>();
  const [galatG, setGalatG] = useState(galatGoogle);
  const { register, control, handleSubmit, watch, setError, formState } = useForm<InputDaftar>({
    resolver: zodResolver(skemaDaftar),
    mode: "onTouched",
    defaultValues: { nama: "", email: "", sandi: "", setuju: false as unknown as true },
  });
  const v = watch();
  const semuaValid = skemaDaftar.safeParse(v).success;
  const { errors, isSubmitting } = formState;

  const kirim = handleSubmit(async (data) => {
    setGalatServer(undefined);
    const r = await aksiDaftar(data);
    if (r && !r.ok) {
      if (r.field === "email" || r.field === "nama" || r.field === "sandi") setError(r.field, { message: r.pesan });
      else setGalatServer(r.pesan);
    }
  });

  return (
    <KartuAuth>
      {info ? <Banner jenis="info" className="mb-4">{info}</Banner> : null}
      {galatG ? <AlertError className="mb-4" pesan={galatG} onCobaLagi={() => setGalatG(undefined)} /> : null}
      <h1 className="type-h2">Buat Akun Gratis</h1>
      <p className="mt-1 text-text-muted">Coba 2 tryout SKD gratis, tanpa kartu kredit.</p>
      <div className="mt-6">
        <TombolGoogle next={next} asal="/daftar" onGagal={setGalatG} />
      </div>
      <PemisahAtau />
      <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
        {galatServer ? <AlertError pesan={galatServer} onCobaLagi={() => void kirim()} /> : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor="nama">Nama Lengkap</Label>
          <Input id="nama" autoComplete="name" aria-invalid={!!errors.nama} aria-describedby="nama-galat" {...register("nama")} />
          <PesanField id="nama-galat" pesan={errors.nama?.message} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="email-galat" {...register("email")} />
          <PesanField id="email-galat" pesan={errors.email?.message} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="sandi">Kata Sandi</Label>
          <FieldSandi id="sandi" autoComplete="new-password" aria-invalid={!!errors.sandi} aria-describedby="sandi-petunjuk" {...register("sandi")} />
          <p
            id="sandi-petunjuk"
            className={cn("flex items-center gap-1 type-small", sandiValid(v.sandi) ? "text-success" : errors.sandi ? "text-danger" : "text-text-muted")}
          >
            {sandiValid(v.sandi) ? <CheckIcon className="size-4" aria-hidden /> : null}
            {PESAN_SANDI}
          </p>
        </div>
        <Controller
          control={control}
          name="setuju"
          render={({ field }) => (
            <div className="flex items-start gap-3">
              <Checkbox id="setuju" checked={field.value === true} onCheckedChange={(c) => field.onChange(c === true)} className="mt-0.5" />
              <Label htmlFor="setuju" className="block font-normal leading-6">
                Saya menyetujui{" "}
                <Link href="/syarat-ketentuan" target="_blank" className="text-primary underline">
                  Syarat & Ketentuan
                </Link>{" "}
                dan{" "}
                <Link href="/kebijakan-privasi" target="_blank" className="text-primary underline">
                  Kebijakan Privasi
                </Link>
              </Label>
            </div>
          )}
        />
        <Button type="submit" className="w-full" disabled={!semuaValid || isSubmitting}>
          {isSubmitting ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
          Daftar
        </Button>
      </form>
      <p className="mt-6 text-center type-small text-text-muted">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-medium text-primary">
          Masuk
        </Link>
      </p>
    </KartuAuth>
  );
}
