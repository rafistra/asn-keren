/** "Rp50.000" (README design system: format angka Indonesia). */
export function formatRupiah(n: number) {
  return `Rp${n.toLocaleString("id-ID")}`;
}
