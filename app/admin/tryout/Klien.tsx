"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckIcon, Loader2Icon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import { DaftarUrut } from "@/components/admin/DaftarUrut";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  aksiCariSoalTayang,
  aksiDuplikatPaket,
  aksiSimpanPaket,
  aksiTarikPaket,
  aksiTayangkanPaket,
  aksiUrutkanPaket,
} from "@/server/kon/aksi";
import { cn } from "@/lib/utils";
import { BadgeStatus } from "../soal/Klien";
import { useCegahTinggal } from "../soal/[id]/EditorSoal";

type Paket = { id: string; nama: string; jenis: string; aturan: string; jumlahSoal: number; status: string; urutan: number; jumlahSesi: number };

export function BadgeJenis({ jenis }: { jenis: string }) {
  return jenis === "PREMIUM" ? <Badge className="bg-accent text-on-signal">Premium</Badge> : <Badge variant="outline">Gratis</Badge>;
}

export function DaftarPaket({ awal }: { awal: Paket[] }) {
  const [item, setItem] = useState(awal);
  return (
    <div className="flex flex-col gap-4">
      <Link href="/admin/tryout?paket=baru" className={cn(buttonVariants(), "w-fit")}>
        <PlusIcon className="size-4" aria-hidden /> Tambah Paket
      </Link>
      {item.length === 0 ? (
        <StateKosong judul="Belum ada paket" subjudul="Susun paket tryout dari soal yang sudah Tayang." />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <div className="hidden min-w-[760px] grid-cols-[44px_2fr_1fr_1fr_1fr_1fr_1fr_1fr] gap-2 border-b border-border px-2 py-3 type-small font-medium text-text-muted md:grid">
            <span />
            <span>Nama</span>
            <span>Jenis</span>
            <span>Versi Aturan CAT</span>
            <span>Jumlah Soal</span>
            <span>Status</span>
            <span>Urutan</span>
            <span>Jumlah Sesi</span>
          </div>
          <DaftarUrut
            item={item}
            onUbah={async (baru) => {
              setItem(baru);
              const r = await aksiUrutkanPaket(baru.map((x) => x.id));
              if (r.ok) toast.success("Urutan paket disimpan.");
            }}
            render={(p, i) => (
              <div className="grid min-w-[700px] grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_1fr] items-center gap-2 py-2 pr-2 type-small">
                <Link href={`/admin/tryout?paket=${p.id}`} className="font-medium text-primary">
                  {p.nama}
                </Link>
                <span>
                  <BadgeJenis jenis={p.jenis} />
                </span>
                <span>{p.aturan}</span>
                <span>{p.jumlahSoal}</span>
                <span>
                  <BadgeStatus status={p.status} />
                </span>
                <span>{i + 1}</span>
                <span>{p.jumlahSesi}</span>
              </div>
            )}
          />
        </div>
      )}
    </div>
  );
}

type SoalPaket = { soalId: number; subtes: string; cuplikan: string; topik: string; status: string; contohPembahasan: boolean };
type Aturan = { id: string; nama: string; aktif: boolean; jumlah: Record<string, number> };
type AwalPaket = { id: string; nama: string; jenis: string; aturanCatId: string; status: string; soal: SoalPaket[] };

function DialogPilihSoal({
  subtes,
  buka,
  onTutup,
  sudah,
  onTambah,
  topik,
}: {
  subtes: string;
  buka: boolean;
  onTutup: () => void;
  sudah: Set<number>;
  onTambah: (s: SoalPaket[]) => void;
  topik: { id: string; nama: string; subtes: string }[];
}) {
  const [q, setQ] = useState("");
  const [topikId, setTopikId] = useState("");
  const [hasil, setHasil] = useState<SoalPaket[]>([]);
  const [pilih, setPilih] = useState<Map<number, SoalPaket>>(new Map());
  useEffect(() => {
    if (!buka) return;
    let batal = false;
    const t = setTimeout(async () => {
      const r = await aksiCariSoalTayang(subtes as "TWK", q, topikId);
      if (!batal) setHasil(r);
    }, 300);
    return () => {
      batal = true;
      clearTimeout(t);
    };
  }, [buka, q, topikId, subtes]);
  return (
    <Dialog
      open={buka}
      onOpenChange={(o) => {
        if (!o) {
          setPilih(new Map());
          onTutup();
        }
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Tambah Soal {subtes}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
            <Input aria-label="Cari soal" placeholder="Cari teks soal" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Pilih aria-label="Topik" className="md:w-52" value={topikId} onChange={(e) => setTopikId(e.target.value)}>
            <option value="">Semua topik</option>
            {topik
              .filter((t) => t.subtes === subtes)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nama}
                </option>
              ))}
          </Pilih>
        </div>
        <ul className="flex flex-col divide-y divide-border">
          {hasil.map((s) => {
            const ada = sudah.has(s.soalId);
            return (
              <li key={s.soalId}>
                <label className={cn("flex min-h-11 items-start gap-3 py-2", ada && "opacity-50")}>
                  <input
                    type="checkbox"
                    className="mt-1 size-5 accent-[var(--color-primary)]"
                    disabled={ada}
                    checked={ada || pilih.has(s.soalId)}
                    onChange={(e) => {
                      const n = new Map(pilih);
                      if (e.target.checked) n.set(s.soalId, s);
                      else n.delete(s.soalId);
                      setPilih(n);
                    }}
                  />
                  <span className="type-small">
                    <span className="font-medium">#{s.soalId}</span> · {s.topik}
                    <br />
                    {s.cuplikan}
                  </span>
                </label>
              </li>
            );
          })}
          {hasil.length === 0 ? <li className="py-6 text-center text-text-muted">Tidak ada soal Tayang yang cocok.</li> : null}
        </ul>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onTutup}>
            Batal
          </Button>
          <Button
            disabled={pilih.size === 0}
            onClick={() => {
              onTambah([...pilih.values()]);
              setPilih(new Map());
              onTutup();
            }}
          >
            Tambahkan {pilih.size} Soal
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function FormPaket({
  aturan,
  topik,
  awal,
}: {
  aturan: Aturan[];
  topik: { id: string; nama: string; subtes: string }[];
  syarat: { lengkap: boolean; syarat: { label: string; terpenuhi: boolean }[] } | null;
  awal: AwalPaket | null;
}) {
  const router = useRouter();
  const tayang = awal?.status === "TAYANG";
  const [nama, setNama] = useState(awal?.nama ?? "");
  const [jenis, setJenis] = useState(awal?.jenis ?? "GRATIS");
  const [aturanCatId, setAturanCatId] = useState(awal?.aturanCatId ?? aturan.find((a) => a.aktif)?.id ?? aturan[0]?.id ?? "");
  const [soal, setSoal] = useState<SoalPaket[]>(awal?.soal ?? []);
  const [dialog, setDialog] = useState<string | null>(null);
  const [memproses, setMemproses] = useState<string | null>(null);
  const [tarik, setTarik] = useState(false);
  const [kotor, setKotor] = useState(false);
  const dialogTinggal = useCegahTinggal(kotor);
  const a = aturan.find((x) => x.id === aturanCatId);

  const per = (s: string) => soal.filter((x) => x.subtes === s);
  const syaratLokal = [
    ...(["TWK", "TIU", "TKP"] as const).map((s) => ({ label: `${s} ${per(s).length}/${a?.jumlah[s] ?? 0} soal`, terpenuhi: per(s).length === (a?.jumlah[s] ?? -1) })),
    (() => {
      const draf = soal.filter((x) => x.status !== "TAYANG").map((x) => x.soalId);
      return { label: draf.length ? `Soal masih Draf: #${draf.join(", #")}` : "Semua soal berstatus Tayang", terpenuhi: draf.length === 0 };
    })(),
  ];
  const lengkap = syaratLokal.every((x) => x.terpenuhi) && nama.trim().length > 0;

  const simpan = async () => {
    const r = await aksiSimpanPaket(awal?.id ?? null, {
      nama,
      jenis,
      aturanCatId,
      soal: soal.map((s) => ({ soalId: s.soalId, contohPembahasan: s.contohPembahasan })),
    });
    if (!r.ok) {
      toast.error(r.pesan);
      return null;
    }
    setKotor(false);
    return "id" in r ? r.id : null;
  };

  const ubahSubtes = (s: string, baru: SoalPaket[]) => {
    setSoal((lama) => [...(["TWK", "TIU", "TKP"] as const).flatMap((x) => (x === s ? baru : lama.filter((y) => y.subtes === x)))]);
    setKotor(true);
  };

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/admin/tryout" className="type-small text-primary">
          ← Paket Tryout
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <h1 className="type-h1">{awal ? awal.nama : "Paket baru"}</h1>
        {awal ? <BadgeStatus status={awal.status} /> : null}
      </div>
      {tayang ? <p className="text-text-muted">Paket Tayang tidak bisa diubah komposisi soalnya. Gunakan &quot;Duplikat Paket&quot; untuk membuat salinan Draf.</p> : null}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="nama">Nama</Label>
          <Input id="nama" maxLength={80} value={nama} onChange={(e) => { setNama(e.target.value); setKotor(true); }} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="jenis">Jenis</Label>
          <Pilih id="jenis" disabled={tayang} value={jenis} onChange={(e) => { setJenis(e.target.value); setKotor(true); }}>
            <option value="GRATIS">Gratis</option>
            <option value="PREMIUM">Premium</option>
          </Pilih>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="aturan">Versi Aturan CAT</Label>
          <Pilih id="aturan" disabled={tayang} value={aturanCatId} onChange={(e) => { setAturanCatId(e.target.value); setKotor(true); }}>
            {aturan.map((x) => (
              <option key={x.id} value={x.id}>
                {x.nama}
                {x.aktif ? " (aktif)" : ""}
              </option>
            ))}
          </Pilih>
        </div>
      </div>
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {(["TWK", "TIU", "TKP"] as const).map((s) => {
            const n = per(s).length;
            const target = a?.jumlah[s] ?? 0;
            return (
              <section key={s} className="rounded-md border border-border">
                <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
                  <h2 className="type-h3">{s}</h2>
                  <span className={cn("type-small font-semibold", n === target ? "text-success" : "text-text-muted")}>
                    {s} {n}/{target}
                  </span>
                  <span className="flex-1" />
                  {!tayang ? (
                    <Button variant="outline" size="sm" onClick={() => setDialog(s)}>
                      <PlusIcon className="size-4" aria-hidden /> Tambah Soal
                    </Button>
                  ) : null}
                </div>
                {n === 0 ? (
                  <p className="p-4 text-text-muted">Belum ada soal.</p>
                ) : (
                  <DaftarUrut
                    bolehSeret={!tayang}
                    item={per(s).map((x) => ({ ...x, id: String(x.soalId) }))}
                    onUbah={(baru) => ubahSubtes(s, baru)}
                    render={(x) => (
                      <div className="flex flex-wrap items-center gap-3 py-2 pr-2 pl-2 type-small">
                        <span className="font-medium">#{x.soalId}</span>
                        <span className="min-w-0 flex-1">
                          {x.cuplikan}
                          <span className="block text-text-muted">{x.topik}{x.status !== "TAYANG" ? " · Draf" : ""}</span>
                        </span>
                        {jenis === "GRATIS" ? (
                          <span className="flex items-center gap-2">
                            <Switch
                              id={`contoh-${x.soalId}`}
                              disabled={tayang}
                              checked={x.contohPembahasan}
                              onCheckedChange={(c) => {
                                setSoal((l) => l.map((y) => (y.soalId === x.soalId ? { ...y, contohPembahasan: c } : y)));
                                setKotor(true);
                              }}
                            />
                            <Label htmlFor={`contoh-${x.soalId}`} className="font-normal">
                              Contoh Pembahasan
                            </Label>
                          </span>
                        ) : null}
                        {!tayang ? (
                          <Button variant="ghost" size="icon-sm" aria-label={`Keluarkan soal #${x.soalId}`} onClick={() => ubahSubtes(s, per(s).filter((y) => y.soalId !== x.soalId))}>
                            <XIcon className="size-4" />
                          </Button>
                        ) : null}
                      </div>
                    )}
                  />
                )}
              </section>
            );
          })}
        </div>
        <aside className="w-full shrink-0 lg:w-80">
          <div className="sticky top-4 rounded-md border border-border bg-surface p-4">
            <h2 className="mb-3 type-h3">Kelengkapan</h2>
            <ul className="flex flex-col gap-2 type-small">
              {syaratLokal.map((x) => (
                <li key={x.label} className={cn("flex items-start gap-2", x.terpenuhi ? "text-success" : "text-danger")}>
                  {x.terpenuhi ? <CheckIcon className="size-4 shrink-0" aria-label="Terpenuhi" /> : <XIcon className="size-4 shrink-0" aria-label="Belum terpenuhi" />}
                  <span>{x.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background lg:left-60">
        <div className="flex flex-wrap items-center justify-end gap-3 px-4 py-3 md:px-6">
          {awal ? (
            <Button
              variant="outline"
              disabled={memproses !== null}
              onClick={async () => {
                setMemproses("duplikat");
                const r = await aksiDuplikatPaket(awal.id);
                setMemproses(null);
                if (r.ok && "id" in r) {
                  toast.success("Paket diduplikat sebagai Draf.");
                  router.push(`/admin/tryout?paket=${r.id}`);
                }
              }}
            >
              Duplikat Paket
            </Button>
          ) : null}
          {tayang ? (
            <>
              <Button
                variant="outline"
                disabled={memproses !== null}
                onClick={async () => {
                  setMemproses("simpan");
                  const id = await simpan();
                  setMemproses(null);
                  if (id) toast.success("Paket disimpan.");
                }}
              >
                Simpan
              </Button>
              <Button variant="destructive" onClick={() => setTarik(true)}>
                Tarik ke Draf
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                disabled={memproses !== null || !nama.trim()}
                onClick={async () => {
                  setMemproses("simpan");
                  const id = await simpan();
                  setMemproses(null);
                  if (id) {
                    toast.success("Paket disimpan.");
                    if (!awal) router.replace(`/admin/tryout?paket=${id}`);
                    else router.refresh();
                  }
                }}
              >
                {memproses === "simpan" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
                Simpan Draf
              </Button>
              <Button
                disabled={!lengkap || memproses !== null}
                title={!lengkap ? syaratLokal.filter((x) => !x.terpenuhi).map((x) => x.label).join("; ") : undefined}
                onClick={async () => {
                  setMemproses("tayang");
                  const id = await simpan();
                  if (id) {
                    const r = await aksiTayangkanPaket(id);
                    if (r.ok) {
                      toast.success("Paket ditayangkan.");
                      router.push("/admin/tryout");
                    } else toast.error(r.pesan);
                  }
                  setMemproses(null);
                }}
              >
                {memproses === "tayang" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
                Tayangkan Paket
              </Button>
            </>
          )}
        </div>
      </div>
      {dialog ? (
        <DialogPilihSoal
          subtes={dialog}
          buka
          topik={topik}
          sudah={new Set(soal.map((s) => s.soalId))}
          onTutup={() => setDialog(null)}
          onTambah={(baru) => ubahSubtes(dialog, [...per(dialog), ...baru])}
        />
      ) : null}
      {awal ? (
        <DialogKonfirmasi
          open={tarik}
          onOpenChange={setTarik}
          judul="Tarik paket ini ke Draf?"
          penjelasan="Paket hilang dari daftar tryout peserta. Sesi yang sedang berjalan tetap bisa diselesaikan."
          labelAksi="Tarik ke Draf"
          onKonfirmasi={async () => {
            const r = await aksiTarikPaket(awal.id);
            setTarik(false);
            if (r.ok) {
              toast.success("Paket ditarik ke Draf.");
              router.refresh();
            }
          }}
        />
      ) : null}
      {dialogTinggal}
    </div>
  );
}
