"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, ListIcon, LockIcon, SearchXIcon, XIcon } from "lucide-react";
import { GridNomor, type ItemNomor } from "@/components/cat/PanelNomor";
import { HtmlAman, OpsiPembahasan } from "@/components/cat/TampilanSoal";
import { Pilih } from "@/components/pola/Pilih";
import { StateKosong } from "@/components/pola/StateKosong";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { ambilPembahasan } from "@/server/hsl/layanan";
import { cn } from "@/lib/utils";

type Data = NonNullable<Awaited<ReturnType<typeof ambilPembahasan>>>;
type Filter = "semua" | "salah" | "ragu" | "kosong" | "contoh";

const LABEL_STATUS = { benar: "Jawaban Anda benar", salah: "Jawaban Anda salah", kosong: "Tidak dijawab", terjawab: "Terjawab" } as const;

export function TampilanPembahasan({ data }: { data: Data }) {
  const [filter, setFilter] = useState<Filter>("semua");
  const [subtes, setSubtes] = useState("");
  const [laci, setLaci] = useState(false);
  const [aktifId, setAktifId] = useState(data.soal[0]?.soalId);
  const jumlahContoh = data.soal.filter((s) => s.contohPembahasan).length;

  const daftar = useMemo(
    () =>
      data.soal.filter((s) => {
        if (subtes && s.subtes !== subtes) return false;
        if (filter === "salah") return s.status === "salah";
        if (filter === "ragu") return s.ragu;
        if (filter === "kosong") return s.status === "kosong";
        if (filter === "contoh") return s.contohPembahasan;
        return true;
      }),
    [data.soal, filter, subtes],
  );
  const idx = Math.max(0, daftar.findIndex((s) => s.soalId === aktifId));
  const soal = daftar[idx];

  const filterList: { k: Filter; label: string }[] = [
    { k: "semua", label: "Semua" },
    { k: "salah", label: "Salah" },
    { k: "ragu", label: "Ragu-ragu" },
    { k: "kosong", label: "Tidak Dijawab" },
    ...(!data.premium ? [{ k: "contoh" as Filter, label: `Contoh Pembahasan · ${jumlahContoh}` }] : []),
  ];

  const item: ItemNomor[] = daftar.map((s, i) => {
    const dasar = s.status === "salah" ? "salah" : s.status === "kosong" ? "belum" : "terjawab";
    return {
      nomor: s.nomor,
      indeks: i,
      subtes: s.subtes,
      status: i === idx ? "aktif" : dasar,
      statusDasar: i === idx ? dasar : undefined,
      contoh: s.contohPembahasan && !data.premium,
      labelStatus: s.status === "benar" ? "benar" : s.status === "salah" ? "salah" : s.status === "kosong" ? "tidak dijawab" : "terjawab",
    };
  });

  const panel = (
    <div className="flex flex-col gap-4">
      <h2 className="font-semibold">Daftar Soal</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 type-caption text-text-muted" aria-label="Keterangan warna nomor">
        <li className="flex items-center gap-1.5">
          <span className="size-3.5 rounded-[3px] bg-success" aria-hidden />
          Benar
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3.5 rounded-[3px] bg-danger" aria-hidden />
          Salah
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3.5 rounded-[3px] border border-text-muted" aria-hidden />
          Kosong
        </li>
        {!data.premium ? (
          <li className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-info" aria-hidden />
            Contoh
          </li>
        ) : null}
      </ul>
      <GridNomor
        item={item}
        onPilih={(i) => {
          setAktifId(daftar[i].soalId);
          setLaci(false);
        }}
      />
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-6 md:px-6">
      <p className="type-small text-text-muted">
        <Link href={`/hasil/${data.sesi.id}`} className="text-primary">
          Hasil {data.paket.nama}
        </Link>{" "}
        / Pembahasan
      </p>
      <h1 className="sr-only">Pembahasan {data.paket.nama}</h1>
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Saring soal" className="flex flex-wrap gap-2">
          {filterList.map((f) => (
            <button
              key={f.k}
              type="button"
              aria-pressed={filter === f.k}
              onClick={() => setFilter(f.k)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 type-small font-medium",
                filter === f.k ? "border-text bg-text text-bg" : f.k === "contoh" ? "border-info text-text" : "border-border text-text hover:bg-muted",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="flex-1" />
        <label className="flex items-center gap-2 type-small text-text-muted">
          Subtes
          <Pilih value={subtes} onChange={(e) => setSubtes(e.target.value)} className="w-40">
            <option value="">Semua subtes</option>
            <option value="TWK">TWK</option>
            <option value="TIU">TIU</option>
            <option value="TKP">TKP</option>
          </Pilih>
        </label>
      </div>
      {!soal ? (
        <StateKosong ikon={SearchXIcon} judul="Tidak ada soal" subjudul="Tidak ada soal yang cocok dengan filter ini." />
      ) : (
        <div className="flex items-start gap-6">
          <section aria-label="Soal" className="flex min-w-0 flex-1 flex-col gap-5 rounded-lg border border-border p-4 md:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="type-small font-semibold">Soal nomor {soal.nomor}</span>
              <span className="rounded-sm border border-border px-2 py-0.5 type-caption font-semibold text-text-muted">{soal.subtes}</span>
              {soal.contohPembahasan && !data.premium ? (
                <span className="rounded-sm bg-info px-2 py-0.5 type-caption font-semibold text-on-signal">Contoh Pembahasan</span>
              ) : null}
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 type-small font-semibold",
                  soal.status === "benar" ? "text-success" : soal.status === "salah" ? "text-danger" : "text-text-muted",
                )}
              >
                {soal.status === "benar" ? <CheckIcon className="size-4" aria-hidden /> : soal.status === "salah" ? <XIcon className="size-4" aria-hidden /> : null}
                {LABEL_STATUS[soal.status]}
              </span>
              {soal.ragu ? <span className="type-small text-warning">Ditandai ragu-ragu</span> : null}
            </div>
            <HtmlAman html={soal.teks} className="type-question" />
            <OpsiPembahasan
              opsi={soal.opsi}
              jawaban={soal.jawaban}
              subtes={soal.subtes}
              kunci={soal.kunci}
              bobot={soal.bobot}
              tampilkanKunci={soal.terbuka}
              benar={soal.status === "benar" ? true : soal.status === "salah" ? false : null}
            />
            {soal.terbuka && soal.pembahasan ? (
              <div className="rounded-lg border border-border bg-surface p-4 md:p-6">
                <h2 className="mb-2 font-semibold">Pembahasan</h2>
                <HtmlAman html={soal.pembahasan} />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface p-6 text-center">
                <LockIcon className="size-8 text-accent" strokeWidth={1.5} aria-hidden />
                <p className="type-h3">Pembahasan lengkap tersedia di Paket Premium.</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/paket" className={buttonVariants({ size: "lg" })}>
                    Buka Paket Premium
                  </Link>
                  {jumlahContoh > 0 ? (
                    <Button variant="link" size="lg" onClick={() => setFilter("contoh")}>
                      Lihat contoh pembahasan
                    </Button>
                  ) : null}
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" disabled={idx === 0} onClick={() => setAktifId(daftar[idx - 1].soalId)}>
                <ChevronLeftIcon aria-hidden /> Sebelumnya
              </Button>
              <Button variant="outline" className="lg:hidden" onClick={() => setLaci(true)}>
                <ListIcon aria-hidden /> Daftar Soal
              </Button>
              <span className="flex-1" />
              <Button variant="outline" disabled={idx >= daftar.length - 1} onClick={() => setAktifId(daftar[idx + 1].soalId)}>
                Berikutnya <ChevronRightIcon aria-hidden />
              </Button>
            </div>
          </section>
          <aside aria-label="Daftar soal" className="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-80 shrink-0 overflow-y-auto rounded-lg border border-border p-5 lg:block">
            {panel}
          </aside>
        </div>
      )}
      <Sheet open={laci} onOpenChange={setLaci}>
        <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto p-4">
          <SheetHeader className="sr-only">
            <SheetTitle>Daftar Soal</SheetTitle>
          </SheetHeader>
          {panel}
        </SheetContent>
      </Sheet>
    </div>
  );
}
