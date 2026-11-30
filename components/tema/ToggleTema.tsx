"use client";

import { useSyncExternalStore } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { simpanTema } from "@/server/aut/tema";
import { TEMA_KE_ENUM, terapkanTema, type Tema } from "./skrip-tema";

function langganan(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const ubahSistem = () => {
    if ((document.documentElement.getAttribute("data-tema") || "sistem") === "sistem") terapkanTema("sistem");
    cb();
  };
  mq.addEventListener("change", ubahSistem);
  window.addEventListener("tema-berubah", cb);
  return () => {
    mq.removeEventListener("change", ubahSistem);
    window.removeEventListener("tema-berubah", cb);
  };
}
const ambil = () => ((document.documentElement.getAttribute("data-tema") as Tema) || "sistem");

export function useTema(masuk: boolean) {
  const tema = useSyncExternalStore<Tema>(langganan, ambil, () => "sistem");
  const pilih = (t: Tema) => {
    terapkanTema(t);
    if (masuk) {
      document.documentElement.setAttribute("data-tema-akun", t);
      void simpanTema(TEMA_KE_ENUM[t]);
    }
    window.dispatchEvent(new Event("tema-berubah"));
  };
  return { tema, pilih };
}

const LABEL: Record<Tema, string> = { terang: "Terang", gelap: "Gelap", sistem: "Ikuti Sistem" };

export function ToggleTema({ masuk }: { masuk: boolean }) {
  const { tema, pilih } = useTema(masuk);
  const Ikon = tema === "terang" ? SunIcon : tema === "gelap" ? MoonIcon : MonitorIcon;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" aria-label={`Mode tampilan: ${LABEL[tema]}`} />}
      >
        <Ikon className="size-5" strokeWidth={1.5} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuRadioGroup value={tema} onValueChange={(v) => pilih(v as Tema)}>
          {(Object.keys(LABEL) as Tema[]).map((t) => (
            <DropdownMenuRadioItem key={t} value={t} className="min-h-11">
              {LABEL[t]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
