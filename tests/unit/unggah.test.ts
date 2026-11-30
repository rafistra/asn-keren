import { describe, expect, it } from "vitest";
import { jenisGambar, validasiGambar } from "@/lib/unggah";

const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const jpg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const webp = Uint8Array.from([...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP")]);

describe("unggahan gambar (CLAUDE.md §10, FR-KON-004)", () => {
  it("menerima JPG, PNG, WebP berdasarkan isi file", () => {
    expect(jenisGambar(png)).toBe("png");
    expect(jenisGambar(jpg)).toBe("jpg");
    expect(jenisGambar(webp)).toBe("webp");
  });
  it("menolak GIF/SVG dan file lebih dari 1 MB", () => {
    expect(validasiGambar(Buffer.from("GIF89a....")).ok).toBe(false);
    expect(validasiGambar(Buffer.from("<svg xmlns=...>")).ok).toBe(false);
    const besar = new Uint8Array(1024 * 1024 + 1);
    besar.set(png);
    expect(validasiGambar(besar)).toEqual({ ok: false, pesan: "Gambar harus JPG, PNG, atau WebP, maksimal 1 MB." });
  });
});
