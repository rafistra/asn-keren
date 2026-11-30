"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, Loader2Icon, MonitorIcon, SmartphoneIcon } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { AlertError } from "@/components/pola/AlertError";
import { FieldSandi } from "@/components/aut/FieldSandi";
import { useTema } from "@/components/tema/ToggleTema";
import type { Tema } from "@/components/tema/skrip-tema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PESAN_SANDI, sandiValid, skemaNama, skemaSandi } from "@/lib/validasi/aut";
import { formatRelatif } from "@/lib/waktu";
import { aksiBuatSandi, aksiDaftarPerangkat, aksiKeluarkanPerangkat, aksiSimpanProfil, aksiUbahSandi } from "@/server/aut/aksi";
import { cn } from "@/lib/utils";
import { PesanField } from "@/app/(publik)/(auth)/daftar/FormDaftar";

type Perangkat = { id: string; nama: string; seluler: boolean; lastActiveAt: string; ini: boolean };

export function TabAkun(p: {
  tabAwal: string;
  nama: string;
  email: string;
  tema: Tema;
  adaSandi: boolean;
  perangkat: Perangkat[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState(p.tabAwal);
  return (
    <Tabs
      value={tab}
      onValueChange={(v) => {
        setTab(String(v));
        router.replace(`${pathname}?tab=${v}`, { scroll: false });
      }}
      className="mt-6"
    >
      <TabsList>
        <TabsTrigger value="profil">Profil</TabsTrigger>
        <TabsTrigger value="keamanan">Keamanan</TabsTrigger>
        <TabsTrigger value="perangkat">Perangkat</TabsTrigger>
      </TabsList>
      <TabsContent value="profil" className="mt-6">
        <TabProfil nama={p.nama} email={p.email} />
      </TabsContent>
      <TabsContent value="keamanan" className="mt-6">
        <TabKeamanan adaSandi={p.adaSandi} />
      </TabsContent>
      <TabsContent value="perangkat" className="mt-6">
        <TabPerangkat awal={p.perangkat} />
      </TabsContent>
    </Tabs>
  );
}

function TabProfil({ nama, email }: { nama: string; email: string }) {
  const { tema, pilih } = useTema(true);
  const [awal, setAwal] = useState(nama);
  const [galat, setGalat] = useState<string>();
  const { register, handleSubmit, watch, formState, setError } = useForm<{ nama: string }>({
    resolver: zodResolver(z.object({ nama: skemaNama })),
    mode: "onTouched",
    defaultValues: { nama },
  });
  const berubah = watch("nama").trim() !== awal;
  const simpan = handleSubmit(async (v) => {
    setGalat(undefined);
    const r = await aksiSimpanProfil(v);
    if (r.ok) {
      setAwal(v.nama.trim());
      toast.success("Perubahan disimpan.");
    } else if (r.field === "nama") setError("nama", { message: r.pesan });
    else setGalat(r.pesan);
  });
  return (
    <form onSubmit={simpan} className="flex flex-col gap-6" noValidate>
      {galat ? <AlertError pesan={galat} onCobaLagi={() => void simpan()} /> : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="nama">Nama Lengkap</Label>
        <Input id="nama" aria-describedby="nama-galat" {...register("nama")} />
        <PesanField id="nama-galat" pesan={formState.errors.nama?.message} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} disabled readOnly />
      </div>
      <div className="flex flex-col gap-2">
        <span id="label-tema" className="type-small font-medium">
          Mode Tampilan
        </span>
        <ToggleGroup
          aria-labelledby="label-tema"
          value={[tema]}
          onValueChange={(v) => v[0] && pilih(v[0] as Tema)}
          className="w-fit rounded-md border border-border"
        >
          <ToggleGroupItem value="terang">Terang</ToggleGroupItem>
          <ToggleGroupItem value="gelap">Gelap</ToggleGroupItem>
          <ToggleGroupItem value="sistem">Ikuti Sistem</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Button type="submit" className="w-fit" disabled={!berubah || formState.isSubmitting}>
        {formState.isSubmitting ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        Simpan Perubahan
      </Button>
    </form>
  );
}

function TabKeamanan({ adaSandi: adaAwal }: { adaSandi: boolean }) {
  const [adaSandi, setAdaSandi] = useState(adaAwal);
  const [galat, setGalat] = useState<string>();
  const skema = adaSandi ? z.object({ lama: z.string().min(1, "Kata sandi saat ini wajib diisi."), baru: skemaSandi }) : z.object({ lama: z.string().optional(), baru: skemaSandi });
  const { register, handleSubmit, watch, formState, setError, reset } = useForm<{ lama?: string; baru: string }>({
    resolver: zodResolver(skema),
    mode: "onTouched",
    defaultValues: { lama: "", baru: "" },
  });
  const baru = watch("baru") ?? "";
  const kirim = handleSubmit(async (v) => {
    setGalat(undefined);
    const r = adaSandi ? await aksiUbahSandi(v) : await aksiBuatSandi({ baru: v.baru });
    if (r.ok) {
      toast.success("Kata sandi berhasil diubah.");
      reset();
      setAdaSandi(true);
    } else if (r.field === "lama" || r.field === "baru") setError(r.field, { message: r.pesan });
    else setGalat(r.pesan);
  });
  return (
    <form onSubmit={kirim} className="flex flex-col gap-6" noValidate>
      {galat ? <AlertError pesan={galat} onCobaLagi={() => void kirim()} /> : null}
      {adaSandi ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="lama">Kata Sandi Saat Ini</Label>
          <FieldSandi id="lama" autoComplete="current-password" aria-describedby="lama-galat" {...register("lama")} />
          <PesanField id="lama-galat" pesan={formState.errors.lama?.message} />
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="baru">Kata Sandi Baru</Label>
        <FieldSandi id="baru" autoComplete="new-password" aria-describedby="baru-petunjuk" {...register("baru")} />
        <p id="baru-petunjuk" className={cn("flex items-center gap-1 type-small", sandiValid(baru) ? "text-success" : formState.errors.baru ? "text-danger" : "text-text-muted")}>
          {sandiValid(baru) ? <CheckIcon className="size-4" aria-hidden /> : null}
          {PESAN_SANDI}
        </p>
      </div>
      <Button type="submit" className="w-fit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        {adaSandi ? "Ubah Kata Sandi" : "Buat Kata Sandi"}
      </Button>
    </form>
  );
}

function TabPerangkat({ awal }: { awal: Perangkat[] }) {
  const [daftar, setDaftar] = useState(awal);
  const [target, setTarget] = useState<Perangkat | null>(null);
  const [galat, setGalat] = useState<string>();
  return (
    <div className="flex flex-col gap-4">
      <p className="text-text-muted">Akun Anda bisa masuk di maksimal 2 perangkat sekaligus.</p>
      {galat ? <AlertError pesan={galat} /> : null}
      <ul className="flex flex-col gap-3">
        {daftar.map((d) => {
          const Ikon = d.seluler ? SmartphoneIcon : MonitorIcon;
          return (
            <li key={d.id} className="flex items-center gap-4 rounded-md border border-border bg-surface p-4">
              <Ikon className="size-6 shrink-0 text-text-muted" strokeWidth={1.5} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{d.nama}</p>
                <p className="type-small text-text-muted">Aktif {formatRelatif(new Date(d.lastActiveAt))}</p>
              </div>
              {d.ini ? (
                <Badge variant="outline">Perangkat ini</Badge>
              ) : (
                <Button variant="outline" onClick={() => setTarget(d)}>
                  Keluarkan
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      <DialogKonfirmasi
        open={target !== null}
        onOpenChange={(o) => !o && setTarget(null)}
        judul="Keluarkan perangkat ini?"
        penjelasan={target ? `${target.nama} harus masuk lagi untuk memakai akun ini.` : undefined}
        labelAksi="Keluarkan"
        onKonfirmasi={async () => {
          if (!target) return;
          const r = await aksiKeluarkanPerangkat(target.id);
          if (r.ok) {
            setDaftar(await aksiDaftarPerangkat().then((x) => x.map((p) => ({ ...p, lastActiveAt: new Date(p.lastActiveAt).toISOString() }))));
            toast.success("Perangkat berhasil dikeluarkan.");
            setTarget(null);
          } else {
            setGalat(r.pesan);
            setTarget(null);
          }
        }}
      />
    </div>
  );
}
