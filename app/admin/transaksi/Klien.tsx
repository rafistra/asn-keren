"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CopyIcon, Loader2Icon, ReceiptIcon, SearchIcon } from "lucide-react";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounce } from "@/hooks/useDebounce";
import { useParamUrl } from "@/hooks/useParamUrl";
import { formatRupiah } from "@/lib/format";
import { formatTanggalJam } from "@/lib/waktu";
import { aksiBatalkanKlaim, aksiKlaimManual, aksiSimpanPengaturan } from "@/server/pkt/aksi";

type Baris = { id: string; refId: string; nominal: number; diterimaAt: string; status: string; email: string | null; diklaimAt: string | null };

const lebih24 = (b: { status: string; diterimaAt: string }) => b.status === "BELUM_DIKLAIM" && Date.now() - new Date(b.diterimaAt).getTime() > 86_400_000;

function BadgeStatusTrx({ b }: { b: { status: string; diterimaAt: string } }) {
  if (b.status === "DIKLAIM") return <Badge className="bg-success text-on-signal">Diklaim</Badge>;
  return lebih24(b) ? <Badge className="bg-warning text-on-signal">Belum Diklaim</Badge> : <Badge variant="outline">Belum Diklaim</Badge>;
}

export function FilterTransaksi() {
  const { sp, set } = useParamUrl();
  const [q, setQ] = useState(sp.get("q") ?? "");
  useDebounce(q, 300, (v) => set({ q: v || null }));
  return (
    <div className="mb-4 flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
        <Input aria-label="Cari nomor transaksi atau email" placeholder="Cari nomor transaksi atau email" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Pilih aria-label="Status" className="md:w-48" value={sp.get("status") ?? ""} onChange={(e) => set({ status: e.target.value, lama: null })}>
        <option value="">Semua status</option>
        <option value="belum">Belum Diklaim</option>
        <option value="diklaim">Diklaim</option>
      </Pilih>
    </div>
  );
}

export function TabelTransaksi({ baris }: { baris: Baris[] }) {
  const { set } = useParamUrl();
  if (baris.length === 0) return <StateKosong ikon={ReceiptIcon} judul="Belum ada transaksi" subjudul="Transaksi dari Lynk.id akan muncul di sini." />;
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nomor Transaksi</TableHead>
            <TableHead>Nominal</TableHead>
            <TableHead>Diterima</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Diklaim Oleh</TableHead>
            <TableHead>Waktu Klaim</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {baris.map((b) => (
            <TableRow key={b.id} className="cursor-pointer" onClick={() => set({ id: b.id }, { resetHalaman: false })}>
              <TableCell>
                <button type="button" className="min-h-11 type-code text-primary" onClick={(e) => { e.stopPropagation(); set({ id: b.id }, { resetHalaman: false }); }}>
                  {b.refId}
                </button>
              </TableCell>
              <TableCell className="tabular-nums">{formatRupiah(b.nominal)}</TableCell>
              <TableCell>{formatTanggalJam(new Date(b.diterimaAt))}</TableCell>
              <TableCell>
                <BadgeStatusTrx b={b} />
              </TableCell>
              <TableCell>{b.email ?? "—"}</TableCell>
              <TableCell>{b.diklaimAt ? formatTanggalJam(new Date(b.diklaimAt)) : "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

type Detail = Baris & { messageId: string; payload: string };

export function PanelTransaksi({ detail }: { detail: Detail | null }) {
  const { set } = useParamUrl();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<"klaim" | "batal" | null>(null);
  const d = detail;
  const tutup = () => {
    setEmail("");
    setGalat(null);
    set({ id: null }, { resetHalaman: false });
  };
  return (
    <Sheet open={d !== null} onOpenChange={(o) => !o && tutup()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-full lg:w-[400px] lg:max-w-[400px]">
        {d ? (
          <>
            <SheetHeader>
              <SheetTitle className="type-code">{d.refId}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-6 px-4 pb-6">
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 type-small">
                <dt className="text-text-muted">Nominal</dt>
                <dd>{formatRupiah(d.nominal)}</dd>
                <dt className="text-text-muted">Diterima</dt>
                <dd>{formatTanggalJam(new Date(d.diterimaAt))}</dd>
                <dt className="text-text-muted">message_id</dt>
                <dd className="type-code break-all">{d.messageId}</dd>
                <dt className="text-text-muted">Status</dt>
                <dd>
                  <BadgeStatusTrx b={d} />
                </dd>
                {d.email ? (
                  <>
                    <dt className="text-text-muted">Diklaim oleh</dt>
                    <dd className="break-all">{d.email}</dd>
                  </>
                ) : null}
              </dl>
              <section className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="type-small font-semibold">Payload mentah</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await navigator.clipboard.writeText(d.payload);
                      toast.success("Payload disalin.");
                    }}
                  >
                    <CopyIcon className="size-4" aria-hidden /> Salin
                  </Button>
                </div>
                <pre className="max-h-72 overflow-auto rounded-md border border-border bg-surface p-3 type-caption font-mono">{d.payload}</pre>
              </section>
              {d.status === "BELUM_DIKLAIM" ? (
                <form
                  className="flex flex-col gap-2 border-t border-border pt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setGalat(null);
                    setKonfirmasi("klaim");
                  }}
                >
                  <Label htmlFor="email-peserta">Email peserta</Label>
                  <Input id="email-peserta" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!galat} />
                  {galat ? <p className="type-small text-danger" role="alert">{galat}</p> : null}
                  <Button type="submit" disabled={!email.trim()}>
                    Klaimkan ke Peserta
                  </Button>
                </form>
              ) : (
                <Button variant="destructive" onClick={() => setKonfirmasi("batal")}>
                  Batalkan Klaim
                </Button>
              )}
            </div>
            <DialogKonfirmasi
              open={konfirmasi === "klaim"}
              onOpenChange={(o) => !o && setKonfirmasi(null)}
              destruktif={false}
              judul={`Klaimkan transaksi ini ke ${email.trim()}?`}
              penjelasan="Paket Premium peserta aktif atau diperpanjang 12 bulan, sama seperti klaim oleh peserta."
              labelAksi="Klaimkan"
              onKonfirmasi={async () => {
                const r = await aksiKlaimManual(d.id, email);
                setKonfirmasi(null);
                if (r.ok) {
                  toast.success("Transaksi berhasil diklaimkan.");
                  setEmail("");
                  router.refresh();
                } else setGalat(r.pesan);
              }}
            />
            <DialogKonfirmasi
              open={konfirmasi === "batal"}
              onOpenChange={(o) => !o && setKonfirmasi(null)}
              judul="Batalkan klaim transaksi ini?"
              penjelasan="Masa aktif Premium peserta dikurangi 12 bulan dan transaksi kembali berstatus Belum Diklaim."
              labelAksi="Batalkan Klaim"
              labelBatal="Kembali"
              onKonfirmasi={async () => {
                const r = await aksiBatalkanKlaim(d.id);
                setKonfirmasi(null);
                if (r.ok) {
                  toast.success("Klaim dibatalkan.");
                  router.refresh();
                } else toast.error(r.pesan);
              }}
            />
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export function FormPengaturan({ awal }: { awal: { harga: number; urlProdukLynk: string } }) {
  const [harga, setHarga] = useState(String(awal.harga));
  const [url, setUrl] = useState(awal.urlProdukLynk);
  const [galat, setGalat] = useState<{ field: string; pesan: string } | null>(null);
  const [memproses, setMemproses] = useState(false);
  return (
    <form
      className="flex max-w-lg flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setMemproses(true);
        setGalat(null);
        const r = await aksiSimpanPengaturan({ harga, urlProdukLynk: url });
        setMemproses(false);
        if (r.ok) toast.success("Pengaturan paket disimpan.");
        else setGalat({ field: "field" in r ? String(r.field) : "", pesan: r.pesan });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="harga">Harga (Rp)</Label>
        <Input id="harga" type="number" min={1} inputMode="numeric" value={harga} onChange={(e) => setHarga(e.target.value)} aria-invalid={galat?.field === "harga"} required />
        {galat?.field === "harga" ? <p className="type-small text-danger">{galat.pesan}</p> : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="url">URL Produk Lynk.id</Label>
        <Input id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} aria-invalid={galat?.field === "urlProdukLynk"} required />
        {galat?.field === "urlProdukLynk" ? <p className="type-small text-danger">{galat.pesan}</p> : null}
      </div>
      <p className="type-small text-text-muted">Masa aktif Paket Premium tetap 12 bulan.</p>
      {galat && !["harga", "urlProdukLynk"].includes(galat.field) ? <p className="type-small text-danger">{galat.pesan}</p> : null}
      <Button type="submit" className="w-fit" disabled={memproses}>
        {memproses ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
        Simpan
      </Button>
    </form>
  );
}
