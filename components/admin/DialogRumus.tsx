"use client";

import { useRef, useState } from "react";
import { KotakCentang } from "@/components/pola/KotakCentang";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { latexKeMathml, periksaLatex } from "@/lib/rumus";

export type IsianRumus = { latex: string; blok: boolean; pos?: number };

/** Templat yang sering dipakai di soal SKD. `□` menandai posisi kursor setelah disisipkan. */
const TEMPLAT: { label: string; latex: string }[] = [
  { label: "Pecahan", latex: "\\frac{□}{}" },
  { label: "Pecahan campuran", latex: "□\\frac{}{}" },
  { label: "Pangkat", latex: "□^{}" },
  { label: "Akar", latex: "\\sqrt{□}" },
  { label: "Akar pangkat n", latex: "\\sqrt[□]{}" },
  { label: "×", latex: "\\times □" },
  { label: "÷", latex: "\\div □" },
  { label: "≤", latex: "\\le □" },
  { label: "≥", latex: "\\ge □" },
  { label: "≠", latex: "\\ne □" },
  { label: "π", latex: "\\pi □" },
];

function IsiDialog({ awal, onSimpan, onHapus, onTutup }: { awal: IsianRumus; onSimpan: (r: IsianRumus) => void; onHapus?: () => void; onTutup: () => void }) {
  const [latex, setLatex] = useState(awal.latex);
  const [blok, setBlok] = useState(awal.blok);
  const area = useRef<HTMLTextAreaElement>(null);
  const galat = latex.trim() ? periksaLatex(latex) : null;
  const sisipkan = (t: string) => {
    const el = area.current;
    const awalSel = el?.selectionStart ?? latex.length;
    const akhirSel = el?.selectionEnd ?? latex.length;
    const i = t.indexOf("□");
    const bersih = t.replace("□", "");
    setLatex(latex.slice(0, awalSel) + bersih + latex.slice(akhirSel));
    requestAnimationFrame(() => {
      el?.focus();
      const p = awalSel + (i < 0 ? bersih.length : i);
      el?.setSelectionRange(p, p);
    });
  };
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (latex.trim() && !galat) onSimpan({ ...awal, latex: latex.trim(), blok });
      }}
    >
      <DialogHeader>
        <DialogTitle>{awal.latex ? "Ubah Rumus" : "Sisipkan Rumus"}</DialogTitle>
        <DialogDescription>
          Tulis rumus dengan LaTeX, mis. <code>\frac{"{2xy}{x+y}"}</code> atau <code>\sqrt{"{1369}"}</code>.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Templat rumus">
        {TEMPLAT.map((t) => (
          <Button key={t.label} type="button" variant="outline" size="sm" onClick={() => sisipkan(t.latex)}>
            {t.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="latex-rumus">Rumus (LaTeX)</Label>
        <Textarea id="latex-rumus" ref={area} value={latex} onChange={(e) => setLatex(e.target.value)} rows={3} className="font-mono" autoFocus aria-invalid={!!galat} spellCheck={false} />
      </div>
      <div className="flex min-h-16 items-center justify-center rounded-md border border-border bg-surface p-4" aria-live="polite">
        {!latex.trim() ? (
          <span className="type-small text-text-muted">Pratinjau rumus tampil di sini.</span>
        ) : galat ? (
          <span className="type-small text-danger" role="alert">
            {galat}
          </span>
        ) : (
          <span className="konten-kaya" dangerouslySetInnerHTML={{ __html: latexKeMathml(latex, blok) }} />
        )}
      </div>
      {awal.pos === undefined ? (
        <label className="flex items-center gap-2 type-small">
          <KotakCentang checked={blok} onCheckedChange={setBlok} />
          Tampilkan di baris sendiri
        </label>
      ) : null}
      <DialogFooter>
        {onHapus ? (
          <Button type="button" variant="ghost" className="text-danger sm:mr-auto" onClick={onHapus}>
            Hapus Rumus
          </Button>
        ) : null}
        <Button type="button" variant="outline" onClick={onTutup}>
          Batal
        </Button>
        <Button type="submit" disabled={!latex.trim() || !!galat}>
          Simpan Rumus
        </Button>
      </DialogFooter>
    </form>
  );
}

/** Dialog sisip/ubah rumus untuk EditorKaya. */
export function DialogRumus({ isian, onSimpan, onHapus, onTutup }: { isian: IsianRumus | null; onSimpan: (r: IsianRumus) => void; onHapus?: () => void; onTutup: () => void }) {
  return (
    <Dialog open={!!isian} onOpenChange={(o) => !o && onTutup()}>
      <DialogContent className="sm:max-w-lg">
        {isian ? <IsiDialog key={`${isian.pos ?? "baru"}-${isian.latex}`} awal={isian} onSimpan={onSimpan} onHapus={isian.pos !== undefined ? onHapus : undefined} onTutup={onTutup} /> : null}
      </DialogContent>
    </Dialog>
  );
}
