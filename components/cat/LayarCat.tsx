"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangleIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, CloudOffIcon, FlagIcon, ListIcon, Loader2Icon, TimerIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatHitungMundur } from "@/lib/waktu";
import { cn } from "@/lib/utils";
import { GridNomor, LegendaNomor, type ItemNomor } from "./PanelNomor";
import { HtmlAman, KepalaSoal, OpsiCat } from "./TampilanSoal";

export type DataSesiCat = {
  id: string;
  namaPaket: string;
  info: string;
  batasWaktu: string;
  waktuServer: string;
  soalTerakhir: number;
  soal: { nomor: number; soalId: number; subtes: string; teks: string; opsi: { label: string; teks: string; html: string | null; gambar: string | null }[] }[];
  jawaban: Record<string, { opsi: string | null; ragu: boolean }>;
};

type Jawab = { opsi: string | null; ragu: boolean };
type Antre = Record<string, Jawab & { nomor: number }>;
type StatusSimpan = "tersimpan" | "menyimpan" | "gagal";

const LIMA_MENIT = 5 * 60 * 1000;
const JEDA_ULANG = 5000;

function kunciLokal(sesiId: string) {
  return `asn-keren:cat:${sesiId}`;
}
function bacaAntre(sesiId: string): Antre {
  try {
    return JSON.parse(localStorage.getItem(kunciLokal(sesiId)) ?? "{}") as Antre;
  } catch {
    return {};
  }
}
function tulisAntre(sesiId: string, a: Antre) {
  try {
    if (Object.keys(a).length === 0) localStorage.removeItem(kunciLokal(sesiId));
    else localStorage.setItem(kunciLokal(sesiId), JSON.stringify(a));
  } catch {}
}

export function LayarCat({ data, paketId }: { data: DataSesiCat; paketId: string }) {
  const router = useRouter();
  const total = data.soal.length;
  const [indeks, setIndeks] = useState(() => {
    // Posisi lokal lebih baru daripada server jika halaman dimuat ulang di perangkat yang sama.
    let awal = data.soalTerakhir;
    try {
      const lokal = localStorage.getItem(`asn-keren:cat-posisi:${data.id}`);
      if (lokal !== null && Number.isInteger(Number(lokal))) awal = Number(lokal);
    } catch {}
    return Math.min(Math.max(0, awal), total - 1);
  });
  const [jawaban, setJawaban] = useState<Record<string, Jawab>>(() => {
    // Gabungkan jawaban server dengan cadangan lokal yang belum terkirim (NFR-002).
    if (typeof window === "undefined") return data.jawaban;
    const lokal = bacaAntre(data.id);
    const gabung: Record<string, Jawab> = { ...data.jawaban };
    for (const [k, v] of Object.entries(lokal)) gabung[k] = { opsi: v.opsi, ragu: v.ragu };
    return gabung;
  });
  const [statusSimpan, setStatusSimpan] = useState<StatusSimpan>("tersimpan");
  const [sisaMs, setSisaMs] = useState(() => new Date(data.batasWaktu).getTime() - new Date(data.waktuServer).getTime());
  const [tabLain, setTabLain] = useState(false);
  const [dialogAkhiri, setDialogAkhiri] = useState(false);
  const [laci, setLaci] = useState(false);
  const [mengakhiri, setMengakhiri] = useState(false);

  // Selisih jam server − jam perangkat; diisi saat mount agar jam perangkat tidak berpengaruh (RB-TRY-002).
  const offset = useRef(0);
  useEffect(() => {
    offset.current = new Date(data.waktuServer).getTime() - Date.now();
  }, [data.waktuServer]);
  const batas = useRef(new Date(data.batasWaktu).getTime());
  const selesai = useRef(false);
  const tabLainRef = useRef(false);
  const mengirim = useRef(false);
  const tokenTab = useRef<string | null>(null);
  const [tokenSiap, setTokenSiap] = useState(false);
  const kirimUlangRef = useRef<() => Promise<void>>(async () => {});
  const peringatan5 = useRef(false);

  const keluarKe = useCallback(
    (url: string) => {
      selesai.current = true;
      router.replace(url);
    },
    [router],
  );

  const tanganiStatus = useCallback(
    async (r: Response) => {
      if (r.status === 401) {
        const j = (await r.json().catch(() => ({}))) as { alasan?: string };
        const q = new URLSearchParams({ next: `/tryout/${paketId}/ujian` });
        if (j.alasan) q.set("alasan", j.alasan);
        keluarKe(`/masuk?${q}`);
        return "berhenti";
      }
      if (r.status === 409) {
        tabLainRef.current = true;
        setTabLain(true);
        return "berhenti";
      }
      if (r.status === 410) {
        const j = (await r.json().catch(() => ({}))) as { kode?: string };
        keluarKe(`/hasil/${data.id}${j.kode === "WAKTU_HABIS" ? "?waktuHabis=1" : ""}`);
        return "berhenti";
      }
      return r.ok ? "ok" : "gagal";
    },
    [data.id, keluarKe, paketId],
  );

  /** Kirim semua jawaban yang masih di antrean lokal. */
  const kirimAntre = useCallback(async () => {
    if (mengirim.current || tabLainRef.current || selesai.current || !tokenTab.current) return;
    const antre = bacaAntre(data.id);
    const kunci = Object.keys(antre);
    if (kunci.length === 0) {
      setStatusSimpan("tersimpan");
      return;
    }
    mengirim.current = true;
    setStatusSimpan("menyimpan");
    let gagal = false;
    for (const k of kunci) {
      const item = antre[k];
      try {
        const r = await fetch(`/api/sesi/${data.id}/jawaban`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ soalId: Number(k), opsiLabel: item.opsi, ragu: item.ragu, nomor: item.nomor, tokenTab: tokenTab.current }),
          keepalive: true,
        });
        const h = await tanganiStatus(r);
        if (h === "berhenti") {
          mengirim.current = false;
          return;
        }
        if (h === "ok") {
          const kini = bacaAntre(data.id);
          // Hapus hanya jika belum diganti jawaban yang lebih baru selama pengiriman.
          if (kini[k] && kini[k].opsi === item.opsi && kini[k].ragu === item.ragu) {
            delete kini[k];
            tulisAntre(data.id, kini);
          }
        } else gagal = true;
      } catch {
        gagal = true;
      }
    }
    mengirim.current = false;
    const sisa = Object.keys(bacaAntre(data.id)).length;
    if (gagal) setStatusSimpan("gagal");
    else if (sisa > 0) void kirimUlangRef.current();
    else setStatusSimpan("tersimpan");
  }, [data.id, tanganiStatus]);
  useEffect(() => {
    kirimUlangRef.current = kirimAntre;
  }, [kirimAntre]);

  const ubahJawaban = useCallback(
    (soalId: number, baru: Jawab) => {
      if (tabLainRef.current || selesai.current) return;
      setJawaban((j) => ({ ...j, [soalId]: baru }));
      const a = bacaAntre(data.id);
      a[soalId] = { ...baru, nomor: indeks };
      tulisAntre(data.id, a);
      void kirimAntre();
    },
    [data.id, indeks, kirimAntre],
  );

  const akhiri = useCallback(
    async (karenaWaktu: boolean) => {
      if (selesai.current) return;
      setMengakhiri(true);
      await kirimAntre();
      try {
        const r = await fetch(`/api/sesi/${data.id}/akhiri`, { method: "POST" });
        if ((await tanganiStatus(r)) === "berhenti") return;
        const j = (await r.json().catch(() => ({}))) as { waktuHabis?: boolean };
        tulisAntre(data.id, {});
        try {
          localStorage.removeItem(`asn-keren:cat-posisi:${data.id}`);
        } catch {}
        keluarKe(`/hasil/${data.id}${karenaWaktu || j.waktuHabis ? "?waktuHabis=1" : ""}`);
      } catch {
        setMengakhiri(false);
        toast.error("Gagal mengakhiri tes. Periksa koneksi lalu coba lagi.");
      }
    },
    [data.id, keluarKe, kirimAntre, tanganiStatus],
  );

  // Klaim tab saat mount; tab lain yang membuka sesi ini kemudian akan menggantikannya (FR-TRY-006).
  const klaimDimulai = useRef(false);
  useEffect(() => {
    // Effect bisa terpanggil dua kali (StrictMode); klaim cukup sekali per instance agar tidak berlomba.
    if (klaimDimulai.current) return;
    klaimDimulai.current = true;
    (async () => {
      try {
        const r = await fetch(`/api/sesi/${data.id}/klaim-tab`, { method: "POST" });
        if ((await tanganiStatus(r)) !== "ok") return;
        const j = (await r.json()) as { tokenTab: string };
        tokenTab.current = j.tokenTab;
        setTokenSiap(true);
        if (typeof BroadcastChannel !== "undefined") {
          const ch = new BroadcastChannel(`asn-keren-cat-${data.id}`);
          ch.postMessage({ tab: j.tokenTab });
          ch.close();
        }
        void kirimUlangRef.current();
      } catch {
        setStatusSimpan("gagal");
      }
    })();
  }, [data.id, tanganiStatus]);

  // Timer dari batas waktu server (FR-TRY-005).
  useEffect(() => {
    const t = setInterval(() => {
      const s = batas.current - (Date.now() + offset.current);
      setSisaMs(s);
      if (s <= LIMA_MENIT && s > 0 && !peringatan5.current) {
        peringatan5.current = true;
        toast.warning("Sisa waktu 5 menit.");
      }
      if (s <= 0 && !selesai.current && !tabLainRef.current) void akhiri(true);
    }, 250);
    return () => clearInterval(t);
  }, [akhiri]);

  // Kirim ulang tiap 5 detik selama antrean belum kosong (FR-TRY-006).
  useEffect(() => {
    // Kirim cadangan lokal dari pemuatan sebelumnya segera setelah mount.
    const awal = setTimeout(() => void kirimAntre(), 0);
    const t = setInterval(() => {
      if (Object.keys(bacaAntre(data.id)).length > 0) void kirimAntre();
    }, JEDA_ULANG);
    return () => {
      clearTimeout(awal);
      clearInterval(t);
    };
  }, [data.id, kirimAntre]);

  // Denyut status: tab lain, waktu habis, sinkron jam server.
  useEffect(() => {
    const cek = async () => {
      if (selesai.current || tabLainRef.current || !tokenTab.current) return;
      try {
        const r = await fetch(`/api/sesi/${data.id}/status?tab=${tokenTab.current}`, { cache: "no-store" });
        if (r.status === 401) return void tanganiStatus(r);
        const j = (await r.json()) as { kode: string; waktuServer?: string };
        if (j.kode === "TAB_LAIN") {
          tabLainRef.current = true;
          setTabLain(true);
        } else if (j.kode === "WAKTU_HABIS") keluarKe(`/hasil/${data.id}?waktuHabis=1`);
        else if (j.kode === "SELESAI") keluarKe(`/hasil/${data.id}`);
        else if (j.waktuServer) offset.current = new Date(j.waktuServer).getTime() - Date.now();
      } catch {}
    };
    const t = setInterval(cek, 15000);
    return () => clearInterval(t);
  }, [data.id, keluarKe, tanganiStatus]);

  // Tab lain di browser yang sama terdeteksi seketika.
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel(`asn-keren-cat-${data.id}`);
    ch.onmessage = (e) => {
      if (e.data?.tab && tokenTab.current && e.data.tab !== tokenTab.current) {
        tabLainRef.current = true;
        setTabLain(true);
      }
    };
    return () => ch.close();
  }, [data.id]);

  // Peringatan bawaan browser saat menutup tab atau berpindah halaman.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (!selesai.current && !tabLainRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

  // Simpan posisi soal terakhir yang dibuka: lokal seketika, server dengan jeda singkat.
  useEffect(() => {
    try {
      localStorage.setItem(`asn-keren:cat-posisi:${data.id}`, String(indeks));
    } catch {}
    if (tabLainRef.current || !tokenSiap) return;
    const kirim = () =>
      void fetch(`/api/sesi/${data.id}/posisi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomor: indeks, tokenTab: tokenTab.current }),
        keepalive: true,
      }).catch(() => {});
    const t = setTimeout(kirim, 300);
    window.addEventListener("pagehide", kirim);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pagehide", kirim);
    };
  }, [data.id, tokenSiap, indeks]);

  const soal = data.soal[indeks];
  const jw = useMemo(() => jawaban[soal.soalId] ?? { opsi: null, ragu: false }, [jawaban, soal.soalId]);
  const pindah = useCallback((i: number) => setIndeks(Math.min(Math.max(0, i), total - 1)), [total]);

  // Pintasan keyboard: A–E pilih, ←/→ pindah, R ragu-ragu (FR-TRY-003/004).
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (dialogAkhiri || laci || tabLain || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) && (t as HTMLInputElement).type !== "radio") return;
      const k = e.key.toUpperCase();
      if (["A", "B", "C", "D", "E"].includes(k)) {
        e.preventDefault();
        ubahJawaban(soal.soalId, { opsi: k, ragu: jw.ragu });
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        pindah(indeks - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        pindah(indeks + 1);
      } else if (k === "R") {
        e.preventDefault();
        ubahJawaban(soal.soalId, { opsi: jw.opsi, ragu: !jw.ragu });
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [dialogAkhiri, laci, tabLain, indeks, jw, soal.soalId, ubahJawaban, pindah]);

  const ringkas = useMemo(() => {
    let terjawab = 0;
    let ragu = 0;
    for (const s of data.soal) {
      const j = jawaban[s.soalId];
      if (j?.opsi) terjawab += 1;
      if (j?.ragu) ragu += 1;
    }
    return { terjawab, ragu, belum: total - terjawab };
  }, [data.soal, jawaban, total]);

  const itemNomor: ItemNomor[] = data.soal.map((s, i) => {
    const j = jawaban[s.soalId];
    const status = i === indeks ? "aktif" : j?.ragu ? "ragu" : j?.opsi ? "terjawab" : "belum";
    return { nomor: s.nomor, indeks: i, subtes: s.subtes, status, ragu: j?.ragu };
  });

  const peringatan = sisaMs <= LIMA_MENIT;
  const teksRingkas = `Terjawab ${ringkas.terjawab} · Ragu-ragu ${ringkas.ragu} · Belum ${ringkas.belum}`;

  const panel = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-semibold">Daftar Soal</h2>
        <p className="mt-1 type-small text-text-muted" aria-live="polite">
          {teksRingkas}
        </p>
      </div>
      <LegendaNomor />
      <GridNomor
        item={itemNomor}
        onPilih={(i) => {
          pindah(i);
          setLaci(false);
        }}
      />
    </div>
  );

  if (tabLain) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div role="alert" className="flex max-w-md flex-col items-center gap-3 text-center">
          <AlertTriangleIcon className="size-10 text-warning" strokeWidth={1.5} aria-hidden />
          <h1 className="type-h2">Tryout ini dibuka di tab lain.</h1>
          <p className="text-text-muted">Lanjutkan pengerjaan di tab yang terakhir dibuka. Tab ini berhenti mengirim jawaban.</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex max-w-content flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          <div className="min-w-0 flex-1 basis-48">
            <p className="truncate font-semibold">{data.namaPaket}</p>
            <p className="truncate type-caption text-text-muted">{data.info}</p>
          </div>
          <div
            role="timer"
            aria-label={`Sisa waktu ${formatHitungMundur(sisaMs)}`}
            className={cn("flex items-center gap-2 rounded-md border bg-background px-4 py-1.5", peringatan ? "border-warning text-warning" : "border-border")}
          >
            <TimerIcon className="size-5" strokeWidth={1.5} aria-hidden />
            <span className="type-timer">{formatHitungMundur(sisaMs)}</span>
          </div>
          <div className="flex flex-1 basis-48 items-center justify-end gap-3">
            <span
              aria-live="polite"
              className={cn("flex items-center gap-1.5 type-small", statusSimpan === "gagal" ? "text-danger" : "text-text-muted")}
            >
              {statusSimpan === "menyimpan" ? <Loader2Icon className="size-4 animate-spin" aria-hidden /> : statusSimpan === "gagal" ? <CloudOffIcon className="size-4" aria-hidden /> : <CheckIcon className="size-4" aria-hidden />}
              {statusSimpan === "menyimpan" ? "Menyimpan…" : statusSimpan === "gagal" ? "Gagal menyimpan, mencoba lagi…" : "Tersimpan"}
            </span>
            <Button variant="destructive" onClick={() => setDialogAkhiri(true)} disabled={mengakhiri}>
              Akhiri Tes
            </Button>
          </div>
        </div>
      </header>
      <main id="konten" className="mx-auto flex w-full max-w-content flex-1 items-start gap-6 px-4 py-6 md:px-6">
        <section aria-label="Soal" className="flex min-w-0 flex-1 flex-col gap-5 rounded-md border border-border bg-surface p-4 md:p-6">
          <KepalaSoal nomor={soal.nomor} subtes={soal.subtes} />
          <HtmlAman html={soal.teks} className="type-question" />
          <OpsiCat
            key={soal.soalId}
            nama={`soal-${soal.soalId}`}
            opsi={soal.opsi}
            dipilih={jw.opsi}
            onPilih={(l) => ubahJawaban(soal.soalId, { opsi: l, ragu: jw.ragu })}
          />
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button variant="outline" disabled={indeks === 0} onClick={() => pindah(indeks - 1)}>
              <ChevronLeftIcon aria-hidden /> Sebelumnya
            </Button>
            <Button
              variant="outline"
              aria-pressed={jw.ragu}
              onClick={() => ubahJawaban(soal.soalId, { opsi: jw.opsi, ragu: !jw.ragu })}
              className={cn("border-warning text-warning hover:text-warning", jw.ragu && "bg-warning text-on-signal hover:bg-warning/90 hover:text-on-signal")}
            >
              <FlagIcon aria-hidden /> Ragu-ragu
            </Button>
            <Button variant="ghost" disabled={!jw.opsi} onClick={() => ubahJawaban(soal.soalId, { opsi: null, ragu: jw.ragu })}>
              Hapus Jawaban
            </Button>
            <Button variant="outline" className="lg:hidden" onClick={() => setLaci(true)}>
              <ListIcon aria-hidden /> Daftar Soal
            </Button>
            <span className="flex-1" />
            {indeks === total - 1 ? (
              <Button variant="destructive" onClick={() => setDialogAkhiri(true)}>
                Akhiri Tes
              </Button>
            ) : (
              <Button onClick={() => pindah(indeks + 1)}>
                Berikutnya <ChevronRightIcon aria-hidden />
              </Button>
            )}
          </div>
          <p className="hidden type-caption text-text-muted md:block">Pintasan: A–E pilih jawaban · ← → pindah soal · R ragu-ragu</p>
        </section>
        <aside aria-label="Daftar soal" className="sticky top-24 hidden max-h-[calc(100vh-7rem)] w-80 shrink-0 overflow-y-auto rounded-md border border-border bg-surface p-5 lg:block">
          {panel}
        </aside>
      </main>
      <Sheet open={laci} onOpenChange={setLaci}>
        <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto p-4">
          <SheetHeader className="sr-only">
            <SheetTitle>Daftar Soal</SheetTitle>
          </SheetHeader>
          {panel}
        </SheetContent>
      </Sheet>
      <AlertDialog open={dialogAkhiri} onOpenChange={setDialogAkhiri}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Akhiri tes sekarang?</AlertDialogTitle>
            <AlertDialogDescription>
              Terjawab {ringkas.terjawab} · Ragu-ragu {ringkas.ragu} · Belum dijawab {ringkas.belum}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="type-small font-medium text-danger">Jawaban tidak bisa diubah setelah tes diakhiri.</p>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mengakhiri}>Kembali ke Soal</AlertDialogCancel>
            <Button variant="destructive" disabled={mengakhiri} onClick={() => akhiri(false)}>
              {mengakhiri ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
              Akhiri Tes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
