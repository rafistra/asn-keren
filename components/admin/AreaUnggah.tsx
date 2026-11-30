"use client";

import { useRef, useState } from "react";
import { UploadIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Area drag & drop file .xlsx. */
export function AreaUnggah({ onFile, keterangan, disabled }: { onFile: (f: File) => void; keterangan: string; disabled?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [aktif, setAktif] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setAktif(true);
      }}
      onDragLeave={() => setAktif(false)}
      onDrop={(e) => {
        e.preventDefault();
        setAktif(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={cn("flex flex-col items-center gap-3 rounded-lg border-2 border-dashed p-10 text-center", aktif ? "border-primary bg-primary/5" : "border-text-muted")}
    >
      <UploadIcon className="size-10 text-text-muted" strokeWidth={1.5} aria-hidden />
      <p className="font-medium">Seret file .xlsx ke sini, atau</p>
      <button
        type="button"
        disabled={disabled}
        onClick={() => ref.current?.click()}
        className="inline-flex min-h-11 items-center rounded-md border border-input px-4 type-small font-medium hover:bg-muted disabled:opacity-50"
      >
        Pilih File
      </button>
      <p className="type-small text-text-muted">{keterangan}</p>
      <input
        ref={ref}
        type="file"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        className="sr-only"
        aria-label="Pilih file .xlsx"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onFile(f);
        }}
      />
    </div>
  );
}
