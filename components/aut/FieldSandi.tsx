"use client";

import { forwardRef, useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

/** Field kata sandi dengan tombol tampilkan/sembunyikan. */
export const FieldSandi = forwardRef<HTMLInputElement, React.ComponentProps<typeof Input>>(function FieldSandi(props, ref) {
  const [tampil, setTampil] = useState(false);
  return (
    <div className="relative">
      <Input ref={ref} type={tampil ? "text" : "password"} className="pr-12" {...props} />
      <button
        type="button"
        onClick={() => setTampil((t) => !t)}
        aria-label={tampil ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        aria-pressed={tampil}
        className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-sm text-text-muted hover:text-text focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {tampil ? <EyeOffIcon className="size-5" strokeWidth={1.5} /> : <EyeIcon className="size-5" strokeWidth={1.5} />}
      </button>
    </div>
  );
});
