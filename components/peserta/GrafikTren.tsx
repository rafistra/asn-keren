import { formatTanggalPendek } from "@/lib/waktu";

/** FR-HSL-005: grafik garis skor total dengan garis putus-putus ambang total passing grade. */
export function GrafikTren({ titik, ambang }: { titik: { total: number; tanggal: Date; nama: string }[]; ambang: number | null }) {
  const L = 640;
  const T = 220;
  const pad = { kiri: 40, kanan: 16, atas: 16, bawah: 28 };
  const maks = Math.max(550, ...titik.map((t) => t.total), ambang ?? 0);
  const x = (i: number) => pad.kiri + (titik.length <= 1 ? (L - pad.kiri - pad.kanan) / 2 : (i * (L - pad.kiri - pad.kanan)) / (titik.length - 1));
  const y = (v: number) => pad.atas + (1 - v / maks) * (T - pad.atas - pad.bawah);
  const garis = titik.map((t, i) => `${i ? "L" : "M"}${x(i)},${y(t.total)}`).join(" ");
  return (
    <figure>
      <svg viewBox={`0 0 ${L} ${T}`} className="h-auto w-full" role="img" aria-label="Grafik tren skor total">
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={pad.kiri} x2={L - pad.kanan} y1={y(maks * f)} y2={y(maks * f)} className="stroke-border" strokeWidth={1} />
            <text x={pad.kiri - 6} y={y(maks * f) + 4} textAnchor="end" className="fill-text-muted" fontSize={11}>
              {Math.round(maks * f)}
            </text>
          </g>
        ))}
        {ambang !== null ? (
          <g>
            <line x1={pad.kiri} x2={L - pad.kanan} y1={y(ambang)} y2={y(ambang)} className="stroke-danger" strokeWidth={1.5} strokeDasharray="6 4" />
            <text x={L - pad.kanan} y={y(ambang) - 6} textAnchor="end" className="fill-danger" fontSize={11}>
              Ambang {ambang}
            </text>
          </g>
        ) : null}
        <path d={garis} fill="none" className="stroke-primary" strokeWidth={2.5} strokeLinejoin="round" />
        {titik.map((t, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(t.total)} r={4} className="fill-primary" />
            <text x={x(i)} y={T - 8} textAnchor="middle" className="fill-text-muted" fontSize={10}>
              {formatTanggalPendek(t.tanggal)}
            </text>
          </g>
        ))}
      </svg>
      <table className="sr-only">
        <caption>Tren skor total</caption>
        <tbody>
          {titik.map((t, i) => (
            <tr key={i}>
              <th scope="row">
                {t.nama}, {formatTanggalPendek(t.tanggal)}
              </th>
              <td>{t.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
