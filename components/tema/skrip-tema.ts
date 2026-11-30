// Dijalankan sebelum render agar tidak ada kilatan tema yang salah (CLAUDE.md §6).
// Urutan: preferensi akun (data-tema-akun) → localStorage → Ikuti Sistem.
export const SKRIP_TEMA = `(function(){try{var d=document.documentElement;var t=d.getAttribute('data-tema-akun')||localStorage.getItem('tema')||'sistem';var g=t==='gelap'||(t==='sistem'&&window.matchMedia('(prefers-color-scheme: dark)').matches);d.classList.toggle('dark',g);d.setAttribute('data-tema',t);}catch(e){}})();`;

export type Tema = "terang" | "gelap" | "sistem";

export function terapkanTema(t: Tema) {
  const d = document.documentElement;
  const gelap = t === "gelap" || (t === "sistem" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  d.classList.toggle("dark", gelap);
  d.setAttribute("data-tema", t);
  try {
    localStorage.setItem("tema", t);
  } catch {}
}

export const TEMA_KE_ENUM = { terang: "TERANG", gelap: "GELAP", sistem: "SISTEM" } as const;
export const ENUM_KE_TEMA = { TERANG: "terang", GELAP: "gelap", SISTEM: "sistem" } as const;
