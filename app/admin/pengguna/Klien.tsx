"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SearchIcon, UsersIcon } from "lucide-react";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounce } from "@/hooks/useDebounce";
import { useParamUrl } from "@/hooks/useParamUrl";
import { formatTanggalAngka, formatTanggal } from "@/lib/waktu";
import { aksiHapusAkun, aksiUbahStatusAkun } from "@/server/aut/aksi-admin";


type Baris = {
  id: string;
  nama: string;
  email: string;
  metode: string;
  paket: string;
  premium: boolean;
  terverifikasi: boolean;
  daftar: string;
  status: string;
};

export function FilterPengguna() {
  const { sp, set } = useParamUrl();
  const [q, setQ] = useState(sp.get("q") ?? "");
  useDebounce(q, 300, (v) => set({ q: v || null }));
  return (
    <div className="mb-4 flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
        <Input aria-label="Cari nama atau email" placeholder="Cari nama atau email" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Pilih aria-label="Status Paket" className="md:w-44" value={sp.get("paket") ?? ""} onChange={(e) => set({ paket: e.target.value })}>
        <option value="">Semua</option>
        <option value="gratis">Gratis</option>
        <option value="premium">Premium</option>
      </Pilih>
      <Pilih aria-label="Status Akun" className="md:w-44" value={sp.get("status") ?? ""} onChange={(e) => set({ status: e.target.value })}>
        <option value="">Semua</option>
        <option value="aktif">Aktif</option>
        <option value="nonaktif">Nonaktif</option>
      </Pilih>
    </div>
  );
}

export function BadgePaket({ premium, label }: { premium: boolean; label: string }) {
  return premium ? (
    <Badge className="bg-accent text-on-signal">{label}</Badge>
  ) : (
    <Badge variant="outline" className="border-border">
      {label}
    </Badge>
  );
}

export function TabelPengguna({ baris }: { baris: Baris[] }) {
  const { set } = useParamUrl();
  if (baris.length === 0) return <StateKosong ikon={UsersIcon} judul="Pengguna tidak ditemukan" subjudul="Coba kata kunci lain." />;
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Metode Masuk</TableHead>
            <TableHead>Status Paket</TableHead>
            <TableHead>Terverifikasi</TableHead>
            <TableHead>Tanggal Daftar</TableHead>
            <TableHead>Status Akun</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {baris.map((b) => (
            <TableRow key={b.id} className="cursor-pointer" onClick={() => set({ id: b.id }, { resetHalaman: false })}>
              <TableCell>
                <button type="button" className="min-h-11 text-left font-medium hover:text-primary" onClick={(e) => { e.stopPropagation(); set({ id: b.id }, { resetHalaman: false }); }}>
                  {b.nama}
                </button>
              </TableCell>
              <TableCell>{b.email}</TableCell>
              <TableCell>{b.metode}</TableCell>
              <TableCell>
                <BadgePaket premium={b.premium} label={b.paket} />
              </TableCell>
              <TableCell>{b.terverifikasi ? "Ya" : "Tidak"}</TableCell>
              <TableCell>{formatTanggalAngka(new Date(b.daftar))}</TableCell>
              <TableCell>{b.status === "AKTIF" ? "Aktif" : "Nonaktif"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

type Detail = {
  id: string;
  nama: string;
  email: string;
  role: string;
  metode: string;
  paket: string;
  premiumSampai: string | null;
  daftar: string;
  terverifikasi: boolean;
  status: string;
  sesiAktif: number;
  transaksi: { refId: string; diklaimAt: string | null }[];
};

export function PanelPengguna({ detail, adminId }: { detail: Detail | null; adminId: string }) {
  const { set } = useParamUrl();
  const router = useRouter();
  const [dialog, setDialog] = useState<"nonaktif" | "hapus" | null>(null);
  const tutup = () => set({ id: null }, { resetHalaman: false });
  const d = detail;
  return (
    <Sheet open={d !== null} onOpenChange={(o) => !o && tutup()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-full lg:w-[400px] lg:max-w-[400px]">
        {d ? (
          <>
            <SheetHeader>
              <SheetTitle>{d.nama}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-6 px-4 pb-6">
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 type-small">
                <dt className="text-text-muted">Email</dt>
                <dd className="break-all">{d.email}</dd>
                <dt className="text-text-muted">Metode Masuk</dt>
                <dd>{d.metode}</dd>
                <dt className="text-text-muted">Status Paket</dt>
                <dd>
                  <BadgePaket premium={d.paket !== "Gratis"} label={d.paket} />
                </dd>
                <dt className="text-text-muted">Terverifikasi</dt>
                <dd>{d.terverifikasi ? "Ya" : "Tidak"}</dd>
                <dt className="text-text-muted">Status Akun</dt>
                <dd>{d.status === "AKTIF" ? "Aktif" : "Nonaktif"}</dd>
                <dt className="text-text-muted">Sesi aktif</dt>
                <dd>{d.sesiAktif}</dd>
              </dl>
              <section>
                <h3 className="mb-2 type-small font-semibold">Transaksi diklaim</h3>
                {d.transaksi.length === 0 ? (
                  <p className="type-small text-text-muted">Belum ada transaksi.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {d.transaksi.map((t) => (
                      <li key={t.refId} className="flex justify-between gap-2 type-small">
                        <span className="type-code">{t.refId}</span>
                        <span className="text-text-muted">{t.diklaimAt ? formatTanggal(new Date(t.diklaimAt)) : "—"}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              {d.id !== adminId && d.role !== "ADMIN" ? (
                d.status === "AKTIF" ? (
                  <Button variant="outline" onClick={() => setDialog("nonaktif")}>
                    Nonaktifkan Akun
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={async () => {
                      const r = await aksiUbahStatusAkun(d.id, "AKTIF");
                      if (r.ok) {
                        toast.success("Akun diaktifkan kembali.");
                        router.refresh();
                      } else toast.error(r.pesan);
                    }}
                  >
                    Aktifkan Kembali
                  </Button>
                )
              ) : null}
              {d.role !== "ADMIN" ? (
                <section className="flex flex-col gap-2 border-t border-border pt-4">
                  <h3 className="type-small font-semibold">Data Pribadi</h3>
                  <a href={`/admin/pengguna/${d.id}/unduh`} className={buttonVariants({ variant: "outline" })} download>
                    Unduh Data Peserta
                  </a>
                  <Button variant="destructive" onClick={() => setDialog("hapus")}>
                    Hapus Akun
                  </Button>
                </section>
              ) : null}
            </div>
            <DialogKonfirmasi
              open={dialog === "nonaktif"}
              onOpenChange={(o) => !o && setDialog(null)}
              judul="Nonaktifkan akun ini?"
              penjelasan="Peserta tidak bisa masuk dan semua sesinya diakhiri. Masa aktif paket tetap berjalan."
              labelAksi="Nonaktifkan"
              onKonfirmasi={async () => {
                const r = await aksiUbahStatusAkun(d.id, "NONAKTIF");
                setDialog(null);
                if (r.ok) {
                  toast.success("Akun dinonaktifkan.");
                  router.refresh();
                } else toast.error(r.pesan);
              }}
            />
            <DialogKonfirmasi
              open={dialog === "hapus"}
              onOpenChange={(o) => !o && setDialog(null)}
              judul="Hapus akun dan data peserta ini?"
              penjelasan="Nama, email, akun Google, dan progres dihapus permanen. Riwayat tryout dianonimkan sehingga ranking tetap utuh. Ketik email peserta untuk melanjutkan."
              labelAksi="Hapus Permanen"
              konfirmasiTeks={d.email}
              labelKonfirmasiTeks="Email peserta"
              onKonfirmasi={async () => {
                const r = await aksiHapusAkun(d.id, d.email);
                setDialog(null);
                if (r.ok) {
                  toast.success("Akun dan data peserta telah dihapus.");
                  tutup();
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
