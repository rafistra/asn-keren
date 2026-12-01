// Ubah gambar SVG buatan AI menjadi PNG berlatar putih untuk soal dan modul.
//
//   pnpm svg-ke-png bahan/siap/<batch>/gambar/sumber/*.svg [--lebar 800] [--keluar <folder>]
//
// PNG ditulis ke folder induk `sumber/` (mis. gambar/sumber/x.svg → gambar/x.png), kecuali --keluar diisi.
// Latar putih wajib: PNG transparan dengan garis gelap tidak terlihat di mode gelap.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { MAKS_GAMBAR } from "../lib/unggah";

const argv = process.argv.slice(2);
const ambil = (k: string) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const lebar = Number(ambil("lebar") ?? 800);
const keluar = ambil("keluar");
const berkas = argv.filter((a, i) => a.toLowerCase().endsWith(".svg") && !["--lebar", "--keluar"].includes(argv[i - 1]));

async function main() {
  if (berkas.length === 0) {
    console.error("Pemakaian: pnpm svg-ke-png <berkas.svg …> [--lebar 800] [--keluar <folder>]");
    return 2;
  }
  let gagal = 0;
  for (const f of berkas) {
    const svg = await readFile(f, "utf8");
    const png = new Resvg(svg, { background: "white", fitTo: { mode: "width", value: lebar }, font: { loadSystemFonts: true, defaultFontFamily: "DejaVu Sans" } })
      .render()
      .asPng();
    const dir = keluar ?? (path.basename(path.dirname(f)) === "sumber" ? path.dirname(path.dirname(f)) : path.dirname(f));
    const tujuan = path.join(dir, path.basename(f).replace(/\.svg$/i, ".png"));
    await writeFile(tujuan, png);
    const kb = Math.round(png.length / 1024);
    if (png.length > MAKS_GAMBAR) {
      gagal += 1;
      console.log(`TERLALU BESAR ${tujuan} (${kb} KB > 1024 KB): sederhanakan gambar atau kecilkan --lebar`);
    } else {
      console.log(`OK ${tujuan} (${kb} KB)`);
    }
  }
  return gagal ? 1 : 0;
}

main().then((k) => process.exit(k));
