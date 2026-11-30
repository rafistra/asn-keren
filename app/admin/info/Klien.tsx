"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ImagePlusIcon, Loader2Icon, NewspaperIcon, SearchIcon, XIcon } from "lucide-react";
import { EditorKaya } from "@/components/admin/EditorKaya";
import { unggahGambar } from "@/components/admin/unggah-klien";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/useDebounce";
import { useParamUrl } from "@/hooks/useParamUrl";
import { formatTanggalAngka } from "@/lib/waktu";
import { aksiHapusInfo, aksiSimpanInfo } from "@/server/inf/aksi";
import { BadgeStatus } from "../soal/Klien";
import { useCegahTinggal } from "../soal/[id]/EditorSoal";

const KATEGORI: Record<string, string> = { PENGUMUMAN: "Pengumuman", JADWAL: "Jadwal", TIPS: "Tips" };

export function FilterInfo() {
  const { sp, set } = useParamUrl();
  const [q, setQ] = useState(sp.get("q") ?? "");
  useDebounce(q, 300, (v) => set({ q: v || null }));
  return (
    <div className="mb-4 flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
        <Input aria-label="Cari judul" placeholder="Cari judul" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Pilih aria-label="Kategori" className="md:w-44" value={sp.get("kategori") ?? ""} onChange={(e) => set({ kategori: e.target.value })}>
        <option value="">Semua kategori</option>
        {Object.entries(KATEGORI).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </Pilih>
      <Pilih aria-label="Status" className="md:w-40" value={sp.get("status") ?? ""} onChange={(e) => set({ status: e.target.value })}>
        <option value="">Semua status</option>
        <option value="draf">Draf</option>
        <option value="tayang">Tayang</option>
      </Pilih>
    </div>
  );
}

export function TabelInfo({ baris }: { baris: { id: string; judul: string; kategori: string; status: string; terbitAt: string | null }[] }) {
  const router = useRouter();
  if (baris.length === 0) return <StateKosong ikon={NewspaperIcon} judul="Belum ada info" subjudul="Tambah info rekrutmen pertama." />;
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Judul</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Tanggal Terbit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {baris.map((b) => (
            <TableRow key={b.id} className="cursor-pointer" onClick={() => router.push(`/admin/info?info=${b.id}`)}>
              <TableCell className="whitespace-normal">
                <Link href={`/admin/info?info=${b.id}`} className="font-medium text-primary" onClick={(e) => e.stopPropagation()}>
                  {b.judul}
                </Link>
              </TableCell>
              <TableCell>{KATEGORI[b.kategori]}</TableCell>
              <TableCell>
                <BadgeStatus status={b.status} />
              </TableCell>
              <TableCell>{b.terbitAt ? formatTanggalAngka(new Date(b.terbitAt)) : "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function slugify(s: string) {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}

type Awal = { id: string; judul: string; slug: string; kategori: string; ringkasan: string; isi: string; sumberUrl: string; tanggalAcara: string; sampul: string; status: string };

export function FormInfo({ awal }: { awal: Awal | null }) {
  const router = useRouter();
  const [v, setV] = useState({
    judul: awal?.judul ?? "",
    slug: awal?.slug ?? "",
    kategori: awal?.kategori ?? "PENGUMUMAN",
    ringkasan: awal?.ringkasan ?? "",
    isi: awal?.isi ?? "",
    sumberUrl: awal?.sumberUrl ?? "",
    tanggalAcara: awal?.tanggalAcara ?? "",
    sampul: awal?.sampul ?? "",
  });
  const [slugManual, setSlugManual] = useState(Boolean(awal));
  const [galat, setGalat] = useState<{ field: string; pesan: string } | null>(null);
  const [memproses, setMemproses] = useState<string | null>(null);
  const [kotor, setKotor] = useState(false);
  const [hapus, setHapus] = useState(false);
  const dialogTinggal = useCegahTinggal(kotor);
  const set = (k: keyof typeof v, nilai: string) => {
    setV((x) => ({ ...x, [k]: nilai, ...(k === "judul" && !slugManual ? { slug: slugify(nilai) } : {}) }));
    setKotor(true);
  };
  const g = (f: string) => (galat?.field === f ? galat.pesan : undefined);
  const simpan = async (tayangkan: boolean) => {
    setMemproses(tayangkan ? "tayang" : "draf");
    setGalat(null);
    const r = await aksiSimpanInfo(awal?.id ?? null, v, tayangkan);
    setMemproses(null);
    if (!r.ok) {
      setGalat({ field: r.field, pesan: r.pesan });
      if (!r.field) toast.error(r.pesan);
      return;
    }
    setKotor(false);
    toast.success(tayangkan ? "Info ditayangkan." : "Info disimpan.");
    if (!awal && "id" in r) router.replace(`/admin/info?info=${r.id}`);
    else router.refresh();
  };
  return (
    <div className="flex flex-col gap-6 pb-24">
      <Link href="/admin/info" className="type-small text-primary">
        ← Info Rekrutmen
      </Link>
      <div className="flex items-center gap-3">
        <h1 className="type-h1">{awal ? awal.judul : "Info baru"}</h1>
        {awal ? <BadgeStatus status={awal.status} /> : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="judul">Judul</Label>
          <Input id="judul" maxLength={120} value={v.judul} aria-invalid={!!g("judul")} onChange={(e) => set("judul", e.target.value)} />
          {g("judul") ? <p className="type-small text-danger">{g("judul")}</p> : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" value={v.slug} aria-invalid={!!g("slug")} onChange={(e) => { setSlugManual(true); set("slug", e.target.value); }} />
          {g("slug") ? <p className="type-small text-danger">{g("slug")}</p> : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="kategori">Kategori</Label>
          <Pilih id="kategori" value={v.kategori} onChange={(e) => set("kategori", e.target.value)}>
            {Object.entries(KATEGORI).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </Pilih>
        </div>
        {v.kategori === "JADWAL" ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="tanggal">Tanggal Acara</Label>
            <Input id="tanggal" type="date" value={v.tanggalAcara} aria-invalid={!!g("tanggalAcara")} onChange={(e) => set("tanggalAcara", e.target.value)} />
            {g("tanggalAcara") ? <p className="type-small text-danger">{g("tanggalAcara")}</p> : null}
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="ringkasan">Ringkasan</Label>
        <Textarea id="ringkasan" rows={2} maxLength={160} value={v.ringkasan} aria-invalid={!!g("ringkasan")} onChange={(e) => set("ringkasan", e.target.value)} />
        <p className="type-caption text-text-muted">{v.ringkasan.length}/160</p>
        {g("ringkasan") ? <p className="type-small text-danger">{g("ringkasan")}</p> : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="isi">Isi</Label>
        <EditorKaya id="isi" label="Isi info" lengkap nilai={v.isi} onChange={(h) => set("isi", h)} invalid={!!g("isi")} />
        {g("isi") ? <p className="type-small text-danger">{g("isi")}</p> : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="sumber">Tautan Sumber Resmi</Label>
        <Input id="sumber" type="url" value={v.sumberUrl} aria-invalid={!!g("sumberUrl")} onChange={(e) => set("sumberUrl", e.target.value)} />
        {g("sumberUrl") ? <p className="type-small text-danger">{g("sumberUrl")}</p> : null}
      </div>
      <div className="flex flex-col gap-2">
        <span className="type-small font-medium">Gambar Sampul (opsional)</span>
        {v.sampul ? (
          <div className="flex items-start gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={v.sampul} alt="Sampul" className="max-h-40 rounded-md border border-border" />
            <Button variant="ghost" size="icon-sm" aria-label="Hapus sampul" onClick={() => set("sampul", "")}>
              <XIcon className="size-4" />
            </Button>
          </div>
        ) : (
          <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-md border border-input px-4 type-small font-medium hover:bg-muted">
            <ImagePlusIcon className="size-4" aria-hidden /> Pilih Gambar
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  set("sampul", await unggahGambar(f));
                } catch (err) {
                  toast.error((err as Error).message);
                }
              }}
            />
          </label>
        )}
        <p className="type-caption text-text-muted">JPG, PNG, atau WebP, maksimal 1 MB.</p>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background lg:left-60">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          {awal ? (
            <Button variant="ghost" className="text-danger" onClick={() => setHapus(true)}>
              Hapus
            </Button>
          ) : null}
          <span className="flex-1" />
          <Button variant="outline" disabled={memproses !== null} onClick={() => simpan(false)}>
            {memproses === "draf" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Simpan Draf
          </Button>
          <Button disabled={memproses !== null} onClick={() => simpan(true)}>
            {memproses === "tayang" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Simpan & Tayangkan
          </Button>
        </div>
      </div>
      {awal ? (
        <DialogKonfirmasi
          open={hapus}
          onOpenChange={setHapus}
          judul="Hapus info ini?"
          penjelasan={`"${awal.judul}" akan dihapus permanen dan hilang dari halaman Info Rekrutmen.`}
          labelAksi="Hapus Info"
          onKonfirmasi={async () => {
            await aksiHapusInfo(awal.id);
            setKotor(false);
            setHapus(false);
            toast.success("Info dihapus.");
            router.push("/admin/info");
          }}
        />
      ) : null}
      {dialogTinggal}
    </div>
  );
}
