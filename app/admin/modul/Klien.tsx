"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalLinkIcon, Loader2Icon, PlusIcon } from "lucide-react";
import { DaftarUrut } from "@/components/admin/DaftarUrut";
import { EditorKaya } from "@/components/admin/EditorKaya";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatTanggalAngka } from "@/lib/waktu";
import { aksiSimpanBab, aksiTarikBab, aksiUrutkanBab } from "@/server/kon/aksi";
import { cn } from "@/lib/utils";
import { BadgeStatus } from "../soal/Klien";
import { useCegahTinggal } from "../soal/[id]/EditorSoal";

type Bab = { id: string; judul: string; slug: string; topik: string; status: string; urutan: number; diperbarui: string };

export function DaftarBab({ subtes, awal, status }: { subtes: string; awal: Bab[]; status?: string }) {
  const [item, setItem] = useState(awal);
  const kelasTab = (a: boolean) => cn("inline-flex min-h-11 items-center border-b-2 px-4 type-small font-medium no-underline", a ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text");
  return (
    <div className="flex flex-col gap-4">
      <nav className="flex border-b border-border" aria-label="Subtes">
        {["TWK", "TIU", "TKP"].map((s) => (
          <Link key={s} href={`/admin/modul?subtes=${s}${status ? `&status=${status}` : ""}`} className={kelasTab(s === subtes)} aria-current={s === subtes ? "page" : undefined}>
            {s}
          </Link>
        ))}
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/admin/modul?bab=baru&subtes=${subtes}`} className={buttonVariants()}>
          <PlusIcon className="size-4" aria-hidden /> Tambah Bab
        </Link>
        {status ? (
          <Link href={`/admin/modul?subtes=${subtes}`} className="type-small text-primary">
            Hapus filter status ({status === "draf" ? "Draf" : "Tayang"})
          </Link>
        ) : null}
      </div>
      {item.length === 0 ? (
        <StateKosong judul="Belum ada bab" subjudul="Tambah bab materi untuk subtes ini." />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <div className="hidden min-w-[640px] grid-cols-[44px_2fr_1fr_1fr_80px_1fr] gap-2 border-b border-border px-2 py-3 type-small font-medium text-text-muted md:grid">
            <span />
            <span>Judul</span>
            <span>Topik</span>
            <span>Status</span>
            <span>Urutan</span>
            <span>Diperbarui</span>
          </div>
          <DaftarUrut
            item={item}
            bolehSeret={!status}
            onUbah={async (baru) => {
              setItem(baru);
              if ((await aksiUrutkanBab(baru.map((b) => b.id))).ok) toast.success("Urutan bab disimpan.");
            }}
            render={(b, i) => (
              <div className="grid min-w-[600px] grid-cols-[2fr_1fr_1fr_80px_1fr] items-center gap-2 py-2 pr-2 type-small">
                <Link href={`/admin/modul?bab=${b.id}`} className="font-medium text-primary">
                  {b.judul}
                </Link>
                <span>{b.topik}</span>
                <span>
                  <BadgeStatus status={b.status} />
                </span>
                <span>{i + 1}</span>
                <span>{formatTanggalAngka(new Date(b.diperbarui))}</span>
              </div>
            )}
          />
        </div>
      )}
    </div>
  );
}

function slugify(s: string) {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);
}

type AwalBab = { id: string; subtes: string; topikId: string; judul: string; slug: string; ringkasan: string; isi: string; status: string; estimasiMenit: number };

export function FormBab({ topik, awal, subtesAwal }: { topik: { id: string; nama: string; subtes: string }[]; awal: AwalBab | null; subtesAwal: string }) {
  const router = useRouter();
  const [v, setV] = useState({
    subtes: awal?.subtes ?? subtesAwal,
    topikId: awal?.topikId ?? "",
    judul: awal?.judul ?? "",
    slug: awal?.slug ?? "",
    ringkasan: awal?.ringkasan ?? "",
    isi: awal?.isi ?? "",
  });
  const [slugManual, setSlugManual] = useState(Boolean(awal));
  const [galat, setGalat] = useState<{ field: string; pesan: string } | null>(null);
  const [menyimpan, setMenyimpan] = useState<string | null>(null);
  const [kotor, setKotor] = useState(false);
  const [tarik, setTarik] = useState(false);
  const dialogTinggal = useCegahTinggal(kotor);
  const kata = v.isi.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const estimasi = Math.max(1, Math.ceil(kata / 200));

  const set = (k: keyof typeof v, nilai: string) => {
    setV((x) => {
      const n = { ...x, [k]: nilai };
      if (k === "judul" && !slugManual) n.slug = slugify(nilai);
      if (k === "subtes") n.topikId = "";
      return n;
    });
    setKotor(true);
  };

  const simpan = async (tayangkan: boolean) => {
    setMenyimpan(tayangkan ? "tayang" : "draf");
    setGalat(null);
    const r = await aksiSimpanBab(awal?.id ?? null, v, tayangkan);
    setMenyimpan(null);
    if (!r.ok) {
      setGalat({ field: "field" in r ? String(r.field) : "", pesan: r.pesan });
      if (!("field" in r)) toast.error(r.pesan);
      return null;
    }
    setKotor(false);
    toast.success(tayangkan ? "Bab ditayangkan." : "Bab disimpan.");
    if (!awal && "id" in r) router.replace(`/admin/modul?bab=${r.id}`);
    else router.refresh();
    return true;
  };
  const g = (f: string) => (galat?.field === f ? galat.pesan : undefined);

  return (
    <div className="flex flex-col gap-6 pb-24">
      <Link href={`/admin/modul?subtes=${v.subtes}`} className="type-small text-primary">
        ← Modul Belajar
      </Link>
      <div className="flex items-center gap-3">
        <h1 className="type-h1">{awal ? awal.judul : "Bab baru"}</h1>
        {awal ? <BadgeStatus status={awal.status} /> : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="subtes">Subtes</Label>
          <Pilih id="subtes" value={v.subtes} onChange={(e) => set("subtes", e.target.value)}>
            <option value="TWK">TWK</option>
            <option value="TIU">TIU</option>
            <option value="TKP">TKP</option>
          </Pilih>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="topik">Topik</Label>
          <Pilih id="topik" value={v.topikId} aria-invalid={!!g("topikId")} onChange={(e) => set("topikId", e.target.value)}>
            <option value="">Pilih topik</option>
            {topik.filter((t) => t.subtes === v.subtes).map((t) => (
              <option key={t.id} value={t.id}>
                {t.nama}
              </option>
            ))}
          </Pilih>
          {g("topikId") ? <p className="type-small text-danger">{g("topikId")}</p> : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="judul">Judul</Label>
          <Input id="judul" maxLength={100} value={v.judul} aria-invalid={!!g("judul")} onChange={(e) => set("judul", e.target.value)} />
          {g("judul") ? <p className="type-small text-danger">{g("judul")}</p> : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            value={v.slug}
            aria-invalid={!!g("slug")}
            onChange={(e) => {
              setSlugManual(true);
              set("slug", e.target.value);
            }}
          />
          {g("slug") ? <p className="type-small text-danger">{g("slug")}</p> : null}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="ringkasan">Ringkasan</Label>
        <Textarea id="ringkasan" maxLength={160} rows={2} value={v.ringkasan} aria-invalid={!!g("ringkasan")} onChange={(e) => set("ringkasan", e.target.value)} />
        <p className="type-caption text-text-muted">{v.ringkasan.length}/160</p>
        {g("ringkasan") ? <p className="type-small text-danger">{g("ringkasan")}</p> : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="isi">Isi</Label>
        <EditorKaya id="isi" label="Isi bab" lengkap nilai={v.isi} onChange={(h) => set("isi", h)} invalid={!!g("isi")} />
        {g("isi") ? <p className="type-small text-danger">{g("isi")}</p> : null}
        <p className="type-small text-text-muted">Estimasi waktu baca: ±{estimasi} menit ({kata} kata)</p>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background lg:left-60">
        <div className="flex flex-wrap items-center justify-end gap-3 px-4 py-3 md:px-6">
          {awal?.status === "TAYANG" ? (
            <Button variant="ghost" className="text-danger" onClick={() => setTarik(true)}>
              Tarik ke Draf
            </Button>
          ) : null}
          <span className="flex-1" />
          <Button
            variant="outline"
            disabled={!awal}
            title={!awal ? "Simpan bab terlebih dahulu" : undefined}
            onClick={() => awal && window.open(`/belajar/${awal.slug}?pratinjau=1`, "_blank", "noopener")}
          >
            <ExternalLinkIcon className="size-4" aria-hidden /> Pratinjau
          </Button>
          <Button variant="outline" disabled={menyimpan !== null} onClick={() => simpan(false)}>
            {menyimpan === "draf" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Simpan Draf
          </Button>
          <Button disabled={menyimpan !== null} onClick={() => simpan(true)}>
            {menyimpan === "tayang" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Simpan & Tayangkan
          </Button>
        </div>
      </div>
      {awal ? (
        <DialogKonfirmasi
          open={tarik}
          onOpenChange={setTarik}
          judul="Tarik bab ini ke Draf?"
          penjelasan="Bab hilang dari daftar modul belajar peserta."
          labelAksi="Tarik ke Draf"
          onKonfirmasi={async () => {
            await aksiTarikBab(awal.id);
            setTarik(false);
            toast.success("Bab ditarik ke Draf.");
            router.refresh();
          }}
        />
      ) : null}
      {dialogTinggal}
    </div>
  );
}
