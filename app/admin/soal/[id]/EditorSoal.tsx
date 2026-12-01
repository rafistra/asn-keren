"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { EditorKaya } from "@/components/admin/EditorKaya";
import { unggahGambar } from "@/components/admin/unggah-klien";
import { HtmlAman, KepalaSoal, OpsiCat, OpsiPembahasan } from "@/components/cat/TampilanSoal";
import { isiRumus, teksOpsiKeHtml } from "@/lib/rumus";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Pilih } from "@/components/pola/Pilih";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { aksiHapusSoal, aksiSimpanSoal } from "@/server/kon/aksi";
import { cn } from "@/lib/utils";
import { BadgeStatus } from "../Klien";

type Opsi = { label: string; teks: string; gambar: string | null; isKunci: boolean; bobot: number | null };
type Awal = {
  id: number;
  subtes: string;
  topikId: string;
  teks: string;
  pembahasan: string;
  status: string;
  opsi: Opsi[];
  dipakaiPaketTayang: boolean;
  bolehHapus: boolean;
};

const LABEL = ["A", "B", "C", "D", "E"];
const opsiKosong = (): Opsi[] => LABEL.map((l) => ({ label: l, teks: "", gambar: null, isKunci: false, bobot: null }));

/** Dialog "Buang perubahan?" saat meninggalkan halaman dengan perubahan belum tersimpan. */
export function useCegahTinggal(kotor: boolean) {
  const [tujuan, setTujuan] = useState<string | null>(null);
  const router = useRouter();
  useEffect(() => {
    if (!kotor) return;
    const sebelum = (e: BeforeUnloadEvent) => e.preventDefault();
    const klik = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      e.preventDefault();
      e.stopPropagation();
      setTujuan(href);
    };
    window.addEventListener("beforeunload", sebelum);
    document.addEventListener("click", klik, true);
    return () => {
      window.removeEventListener("beforeunload", sebelum);
      document.removeEventListener("click", klik, true);
    };
  }, [kotor]);
  const dialog = (
    <DialogKonfirmasi
      open={tujuan !== null}
      onOpenChange={(o) => !o && setTujuan(null)}
      judul="Buang perubahan?"
      penjelasan="Perubahan yang belum disimpan akan hilang."
      labelAksi="Buang Perubahan"
      onKonfirmasi={() => {
        const t = tujuan!;
        setTujuan(null);
        router.push(t);
      }}
    />
  );
  return dialog;
}

export function EditorSoal({ topik, awal }: { topik: { id: string; nama: string; subtes: string }[]; awal: Awal | null }) {
  const router = useRouter();
  const [subtes, setSubtes] = useState(awal?.subtes ?? "TWK");
  const [topikId, setTopikId] = useState(awal?.topikId ?? "");
  const [teks, setTeks] = useState(awal?.teks ?? "");
  const [pembahasan, setPembahasan] = useState(awal?.pembahasan ?? "");
  const [opsi, setOpsi] = useState<Opsi[]>(awal?.opsi.length === 5 ? awal.opsi : opsiKosong());
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [menyimpan, setMenyimpan] = useState<null | "draf" | "tayang">(null);
  const [kotor, setKotor] = useState(false);
  const [pratinjau, setPratinjau] = useState<"cat" | "pembahasan">("cat");
  const [temaPra, setTemaPra] = useState<"light" | "dark">("light");
  const [tampilPra, setTampilPra] = useState(true);
  const [hapus, setHapus] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const dialogTinggal = useCegahTinggal(kotor);

  const ubah = <T,>(f: (v: T) => void) => (v: T) => {
    f(v);
    setKotor(true);
  };
  const setOpsiKe = (i: number, p: Partial<Opsi>) => {
    setOpsi((o) => o.map((x, j) => (j === i ? { ...x, ...p } : p.isKunci ? { ...x, isKunci: false } : x)));
    setKotor(true);
  };

  const simpan = async (tayangkan: boolean) => {
    setMenyimpan(tayangkan ? "tayang" : "draf");
    setGalat({});
    const r = await aksiSimpanSoal(awal?.id ?? null, { subtes, topikId, teks, pembahasan, opsi }, tayangkan);
    setMenyimpan(null);
    if (r.ok) {
      setKotor(false);
      toast.success(tayangkan ? "Soal ditayangkan." : "Soal disimpan.");
      if (!awal) router.replace(`/admin/soal/${r.id}`);
      else router.refresh();
      return;
    }
    const g: Record<string, string> = {};
    for (const x of r.galat) {
      const k = x.field.startsWith("opsi.") ? `opsi${x.field.split(".")[1]}` : x.field || "umum";
      g[k] ??= x.pesan;
    }
    setGalat(g);
    // Gulir ke field pertama yang salah.
    requestAnimationFrame(() => formRef.current?.querySelector("[data-galat='true']")?.scrollIntoView({ behavior: "smooth", block: "center" }));
    if (g.umum || g.status || g.subtes) toast.error(g.umum ?? g.status ?? g.subtes);
  };

  const kunci = opsi.find((o) => o.isKunci)?.label ?? null;
  const bobot = Object.fromEntries(opsi.map((o) => [o.label, o.bobot ?? 0]));

  return (
    <div className="pb-24">
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/admin/soal" />}>Bank Soal</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{awal ? `Soal #${awal.id}` : "Soal baru"}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="type-h1">{awal ? `Soal #${awal.id}` : "Soal baru"}</h1>
        {awal ? <BadgeStatus status={awal.status} /> : null}
        <Button variant="ghost" className="ml-auto hidden lg:inline-flex" onClick={() => setTampilPra((t) => !t)}>
          {tampilPra ? "Sembunyikan Pratinjau" : "Tampilkan Pratinjau"}
        </Button>
      </div>
      <div className="flex flex-col gap-8 lg:flex-row">
        <form ref={formRef} className="flex min-w-0 flex-1 flex-col gap-6" onSubmit={(e) => e.preventDefault()} noValidate>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2" data-galat={!!galat.subtes}>
              <Label htmlFor="subtes">Subtes</Label>
              <Pilih
                id="subtes"
                value={subtes}
                onChange={(e) => {
                  ubah(setSubtes)(e.target.value);
                  setTopikId("");
                }}
              >
                <option value="TWK">TWK</option>
                <option value="TIU">TIU</option>
                <option value="TKP">TKP</option>
              </Pilih>
            </div>
            <div className="flex flex-col gap-2" data-galat={!!galat.topikId}>
              <Label htmlFor="topik">Topik</Label>
              <Pilih id="topik" value={topikId} aria-invalid={!!galat.topikId} onChange={(e) => ubah(setTopikId)(e.target.value)}>
                <option value="">Pilih topik</option>
                {topik
                  .filter((t) => t.subtes === subtes)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nama}
                    </option>
                  ))}
              </Pilih>
              {galat.topikId ? <p className="type-small text-danger">{galat.topikId}</p> : null}
            </div>
          </div>
          <div className="flex flex-col gap-2" data-galat={!!galat.teks}>
            <Label htmlFor="teks-soal">Teks Soal</Label>
            <EditorKaya id="teks-soal" label="Teks Soal" nilai={teks} onChange={ubah(setTeks)} invalid={!!galat.teks} />
            {galat.teks ? <p className="type-small text-danger">{galat.teks}</p> : null}
          </div>
          <fieldset className="flex flex-col gap-3" data-galat={!!(galat.kunci || galat.bobot)}>
            <legend className="mb-2 type-small font-medium">{subtes === "TKP" ? "Opsi dan bobot (1–5, tiap bobot dipakai satu kali)" : "Opsi dan kunci jawaban"}</legend>
            {opsi.map((o, i) => (
              <div key={o.label} className="flex flex-col gap-2 rounded-md border border-border p-3" data-galat={!!galat[`opsi${i}`]}>
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-text-muted type-small font-semibold">{o.label}</span>
                  <Input aria-label={`Teks opsi ${o.label}`} value={o.teks} aria-invalid={!!galat[`opsi${i}`]} onChange={(e) => setOpsiKe(i, { teks: e.target.value })} />
                  <label className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-muted" title="Tambah gambar">
                    <ImagePlusIcon className="size-5" aria-hidden />
                    <span className="sr-only">Tambah gambar opsi {o.label}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (!f) return;
                        try {
                          setOpsiKe(i, { gambar: await unggahGambar(f) });
                        } catch (err) {
                          toast.error((err as Error).message);
                        }
                      }}
                    />
                  </label>
                  {subtes === "TKP" ? (
                    <Pilih aria-label={`Bobot opsi ${o.label}`} className="w-24 shrink-0" value={o.bobot ?? ""} onChange={(e) => setOpsiKe(i, { bobot: e.target.value ? Number(e.target.value) : null })}>
                      <option value="">Bobot</option>
                      {[1, 2, 3, 4, 5].map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </Pilih>
                  ) : (
                    <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 type-small">
                      <input type="radio" name="kunci" checked={o.isKunci} onChange={() => setOpsiKe(i, { isKunci: true })} className="size-5 accent-[var(--color-primary)]" />
                      Kunci
                    </label>
                  )}
                </div>
                {o.gambar ? (
                  <div className="flex items-center gap-2 pl-11">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={o.gambar} alt={`Gambar opsi ${o.label}`} className="max-h-24 rounded-md" />
                    <Button variant="ghost" size="icon-sm" aria-label={`Hapus gambar opsi ${o.label}`} onClick={() => setOpsiKe(i, { gambar: null })}>
                      <XIcon className="size-4" />
                    </Button>
                  </div>
                ) : null}
                {galat[`opsi${i}`] ? <p className="pl-11 type-small text-danger">{galat[`opsi${i}`]}</p> : null}
              </div>
            ))}
            {galat.kunci || galat.bobot ? <p className="type-small text-danger">{galat.kunci ?? galat.bobot}</p> : null}
            <p className="type-small text-text-muted">
              Rumus di opsi ditulis di antara tanda $, mis. <code>{"$\\frac{2}{5}$"}</code>. Hasilnya terlihat di Pratinjau.
            </p>
          </fieldset>
          <div className="flex flex-col gap-2" data-galat={!!galat.pembahasan}>
            <Label htmlFor="pembahasan">Pembahasan</Label>
            <EditorKaya id="pembahasan" label="Pembahasan" nilai={pembahasan} onChange={ubah(setPembahasan)} invalid={!!galat.pembahasan} />
            {galat.pembahasan ? <p className="type-small text-danger">{galat.pembahasan}</p> : null}
          </div>
        </form>
        {tampilPra ? (
          <aside className="w-full shrink-0 lg:w-[400px]" aria-label="Pratinjau">
            <div className="sticky top-4 flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <ToggleGroup value={[pratinjau]} onValueChange={(v) => v[0] && setPratinjau(v[0] as "cat" | "pembahasan")} className="rounded-md border border-border">
                  <ToggleGroupItem value="cat">Layar CAT</ToggleGroupItem>
                  <ToggleGroupItem value="pembahasan">Pembahasan</ToggleGroupItem>
                </ToggleGroup>
                <ToggleGroup value={[temaPra]} onValueChange={(v) => v[0] && setTemaPra(v[0] as "light" | "dark")} className="rounded-md border border-border">
                  <ToggleGroupItem value="light">Terang</ToggleGroupItem>
                  <ToggleGroupItem value="dark">Gelap</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div className={cn(temaPra, "flex flex-col gap-4 rounded-lg border border-border bg-background p-4 text-text")}>
                <KepalaSoal nomor={1} subtes={subtes} />
                <HtmlAman html={isiRumus(teks) || "<p>Teks soal…</p>"} className="type-question" />
                {pratinjau === "cat" ? (
                  <OpsiCat nama="pratinjau" opsi={opsi.map((o) => ({ ...o, teks: o.teks || "…", html: teksOpsiKeHtml(o.teks) }))} dipilih={null} />
                ) : (
                  <>
                    <OpsiPembahasan opsi={opsi.map((o) => ({ ...o, teks: o.teks || "…", html: teksOpsiKeHtml(o.teks) }))} jawaban={null} subtes={subtes} kunci={kunci} bobot={bobot} tampilkanKunci />
                    <div className="rounded-md border border-border bg-surface p-4">
                      <p className="mb-2 font-semibold">Pembahasan</p>
                      <HtmlAman html={isiRumus(pembahasan) || "<p>…</p>"} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </aside>
        ) : null}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background lg:left-60">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          {awal?.bolehHapus ? (
            <Button variant="ghost" className="text-danger hover:text-danger" onClick={() => setHapus(true)}>
              Hapus
            </Button>
          ) : null}
          <span className="flex-1" />
          {awal?.status === "TAYANG" && awal.dipakaiPaketTayang ? (
            <span className="type-small text-text-muted">Soal dipakai di paket yang sedang tayang.</span>
          ) : null}
          <Button variant="outline" disabled={menyimpan !== null || (awal?.status === "TAYANG" && awal.dipakaiPaketTayang)} onClick={() => simpan(false)}>
            {menyimpan === "draf" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Simpan Draf
          </Button>
          <Button disabled={menyimpan !== null} onClick={() => simpan(true)}>
            {menyimpan === "tayang" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            Simpan & Tayangkan
          </Button>
        </div>
      </div>
      {dialogTinggal}
      {awal ? (
        <DialogKonfirmasi
          open={hapus}
          onOpenChange={setHapus}
          judul="Hapus soal ini?"
          penjelasan={`Soal #${awal.id} akan dihapus permanen dari bank soal.`}
          labelAksi="Hapus Soal"
          onKonfirmasi={async () => {
            const r = await aksiHapusSoal(awal.id);
            setHapus(false);
            if (r.ok) {
              setKotor(false);
              toast.success("Soal dihapus.");
              router.push("/admin/soal");
            } else toast.error(r.pesan);
          }}
        />
      ) : null}
    </div>
  );
}
