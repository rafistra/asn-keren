"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { DialogKonfirmasi } from "@/components/pola/DialogKonfirmasi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { aksiHapusTopik, aksiTambahTopik, aksiUbahTopik } from "@/server/kon/aksi";

type T = { id: string; subtes: string; nama: string; jumlahSoal: number; jumlahBab: number };

function FormInline({ awal, onSimpan, onBatal, label }: { awal: string; onSimpan: (n: string) => Promise<string | null>; onBatal: () => void; label: string }) {
  const [nama, setNama] = useState(awal);
  const [galat, setGalat] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-1"
      onSubmit={async (e) => {
        e.preventDefault();
        setGalat(await onSimpan(nama));
      }}
    >
      <div className="flex gap-2">
        <Input aria-label={label} value={nama} onChange={(e) => setNama(e.target.value)} autoFocus aria-invalid={!!galat} />
        <Button type="submit">Simpan</Button>
        <Button type="button" variant="ghost" onClick={onBatal}>
          Batal
        </Button>
      </div>
      {galat ? <p className="type-small text-danger" role="alert">{galat}</p> : null}
    </form>
  );
}

/** FR-KON-008: tab Topik di /admin/soal. */
export function KelolaTopik({ topik }: { topik: T[] }) {
  const router = useRouter();
  const [ubah, setUbah] = useState<string | null>(null);
  const [tambah, setTambah] = useState<string | null>(null);
  const [hapus, setHapus] = useState<T | null>(null);
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {(["TWK", "TIU", "TKP"] as const).map((s) => (
        <section key={s} className="rounded-md border border-border p-4">
          <h2 className="mb-3 type-h3">{s}</h2>
          <ul className="flex flex-col divide-y divide-border">
            {topik
              .filter((t) => t.subtes === s)
              .map((t) => {
                const dipakai = t.jumlahSoal + t.jumlahBab;
                return (
                  <li key={t.id} className="py-2">
                    {ubah === t.id ? (
                      <FormInline
                        label="Nama topik"
                        awal={t.nama}
                        onBatal={() => setUbah(null)}
                        onSimpan={async (nama) => {
                          const r = await aksiUbahTopik(t.id, nama);
                          if (!r.ok) return r.pesan;
                          setUbah(null);
                          toast.success("Topik disimpan.");
                          router.refresh();
                          return null;
                        }}
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">{t.nama}</p>
                          <p className="type-caption text-text-muted">
                            {t.jumlahSoal} soal · {t.jumlahBab} bab
                          </p>
                        </div>
                        <Button variant="ghost" size="icon" aria-label={`Ubah ${t.nama}`} onClick={() => setUbah(t.id)}>
                          <PencilIcon className="size-4" />
                        </Button>
                        {dipakai > 0 ? (
                          <Tooltip>
                            <TooltipTrigger render={<span tabIndex={0} />}>
                              <Button variant="ghost" size="icon" aria-label={`Hapus ${t.nama}`} disabled>
                                <Trash2Icon className="size-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t.jumlahSoal > 0 ? `Masih dipakai ${t.jumlahSoal} soal.` : `Masih dipakai ${t.jumlahBab} bab.`}</TooltipContent>
                          </Tooltip>
                        ) : (
                          <Button variant="ghost" size="icon" aria-label={`Hapus ${t.nama}`} onClick={() => setHapus(t)}>
                            <Trash2Icon className="size-4 text-danger" />
                          </Button>
                        )}
                      </div>
                    )}
                    {dipakai > 0 && ubah !== t.id ? (
                      <p className="sr-only">{t.jumlahSoal > 0 ? `Masih dipakai ${t.jumlahSoal} soal.` : `Masih dipakai ${t.jumlahBab} bab.`}</p>
                    ) : null}
                  </li>
                );
              })}
          </ul>
          <div className="mt-3">
            {tambah === s ? (
              <FormInline
                label={`Nama topik ${s} baru`}
                awal=""
                onBatal={() => setTambah(null)}
                onSimpan={async (nama) => {
                  const r = await aksiTambahTopik({ subtes: s, nama });
                  if (!r.ok) return r.pesan;
                  setTambah(null);
                  toast.success("Topik ditambahkan.");
                  router.refresh();
                  return null;
                }}
              />
            ) : (
              <Button variant="outline" onClick={() => setTambah(s)}>
                <PlusIcon className="size-4" aria-hidden /> Tambah Topik
              </Button>
            )}
          </div>
        </section>
      ))}
      <DialogKonfirmasi
        open={hapus !== null}
        onOpenChange={(o) => !o && setHapus(null)}
        judul="Hapus topik ini?"
        penjelasan={hapus ? `Topik "${hapus.nama}" akan dihapus permanen.` : undefined}
        labelAksi="Hapus Topik"
        onKonfirmasi={async () => {
          if (!hapus) return;
          const r = await aksiHapusTopik(hapus.id);
          setHapus(null);
          if (r.ok) {
            toast.success("Topik dihapus.");
            router.refresh();
          } else toast.error(r.pesan);
        }}
      />
    </div>
  );
}
