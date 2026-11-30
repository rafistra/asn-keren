"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, Loader2Icon } from "lucide-react";
import { z } from "zod";
import { Banner } from "@/components/pola/Alert";
import { FieldSandi } from "@/components/aut/FieldSandi";
import { KartuAuth } from "@/components/aut/KartuAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PESAN_SANDI, sandiValid, skemaLupaSandi, skemaSandi } from "@/lib/validasi/aut";
import { aksiMintaReset, aksiSandiBaru } from "@/server/aut/aksi";
import { cn } from "@/lib/utils";
import { PesanField } from "../daftar/FormDaftar";

const PESAN_TERKIRIM = "Jika email terdaftar, tautan reset telah dikirim. Periksa kotak masuk atau folder spam.";
const PESAN_TIDAK_BERLAKU = "Tautan reset tidak berlaku lagi. Minta tautan baru.";

export function FormLupaSandi({ tidakBerlaku }: { tidakBerlaku: boolean }) {
  const [terkirim, setTerkirim] = useState(false);
  const [sisa, setSisa] = useState(0);
  const { register, handleSubmit, formState } = useForm<{ email: string }>({ resolver: zodResolver(skemaLupaSandi), mode: "onTouched" });

  useEffect(() => {
    if (sisa <= 0) return;
    const t = setTimeout(() => setSisa((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [sisa]);

  const kirim = handleSubmit(async ({ email }) => {
    await aksiMintaReset(email);
    setTerkirim(true);
    setSisa(60);
  });

  return (
    <KartuAuth>
      {tidakBerlaku ? <Banner jenis="danger" className="mb-4">{PESAN_TIDAK_BERLAKU}</Banner> : null}
      <h1 className="type-h2">Lupa Kata Sandi</h1>
      {terkirim ? (
        <div className="mt-4 flex flex-col gap-4">
          <Banner jenis="info">{PESAN_TERKIRIM}</Banner>
          <Button type="button" variant="outline" disabled={sisa > 0} onClick={() => setTerkirim(false)}>
            {sisa > 0 ? `Kirim ulang dalam ${sisa} dtk` : "Kirim Tautan Reset"}
          </Button>
        </div>
      ) : (
        <form onSubmit={kirim} className="mt-4 flex flex-col gap-4" noValidate>
          <p className="text-text-muted">Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.</p>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" aria-describedby="email-galat" {...register("email")} />
            <PesanField id="email-galat" pesan={formState.errors.email?.message} />
          </div>
          <Button type="submit" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Kirim Tautan Reset
          </Button>
        </form>
      )}
      <Link href="/masuk" className="mt-6 inline-flex min-h-11 items-center type-small font-medium text-primary">
        Kembali ke halaman masuk
      </Link>
    </KartuAuth>
  );
}

const skemaForm = z.object({ sandi: skemaSandi });

export function FormSandiBaru({ token }: { token: string }) {
  const [galat, setGalat] = useState<string | undefined>();
  const { register, handleSubmit, watch, formState } = useForm<{ sandi: string }>({ resolver: zodResolver(skemaForm), mode: "onTouched" });
  const sandi = watch("sandi") ?? "";
  const kirim = handleSubmit(async ({ sandi }) => {
    setGalat(undefined);
    const r = await aksiSandiBaru({ token, sandi });
    if (r && !r.ok) setGalat(r.pesan);
  });
  return (
    <KartuAuth>
      <h1 className="type-h2">Buat Kata Sandi Baru</h1>
      <form onSubmit={kirim} className="mt-4 flex flex-col gap-4" noValidate>
        {galat ? <Banner jenis="danger">{galat}</Banner> : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor="sandi">Kata Sandi Baru</Label>
          <FieldSandi id="sandi" autoComplete="new-password" aria-describedby="sandi-petunjuk" {...register("sandi")} />
          <p id="sandi-petunjuk" className={cn("flex items-center gap-1 type-small", sandiValid(sandi) ? "text-success" : "text-text-muted")}>
            {sandiValid(sandi) ? <CheckIcon className="size-4" aria-hidden /> : null}
            {PESAN_SANDI}
          </p>
        </div>
        <Button type="submit" disabled={!sandiValid(sandi) || formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
          Simpan Kata Sandi
        </Button>
      </form>
    </KartuAuth>
  );
}
