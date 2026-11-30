import { describe, expect, it } from "vitest";
import fixture from "../fixtures/lynk-webhook.json";
import { hitungSignature, parseLynkPayload, signatureValid } from "@/lib/lynk";

describe("FR-PKT-003 verifikasi signature Lynk", () => {
  const t = parseLynkPayload(fixture)!;
  it("pemetaan payload dari satu fungsi parseLynkPayload()", () => {
    expect(t).toEqual({ refId: "LYNK-8F2K19QX", nominal: 50000, messageId: "msg_01JDXK2F7Q9V8A3B4C5D6E7F8G" });
    expect(parseLynkPayload({})).toBeNull();
    expect(parseLynkPayload({ data: { message_data: { refId: "X" } } })).toBeNull();
  });
  it("signature = SHA-256 hex dari amount + refId + message_id + merchant key", async () => {
    const { createHash } = await import("node:crypto");
    const harap = createHash("sha256").update("50000LYNK-8F2K19QXmsg_01JDXK2F7Q9V8A3B4C5D6E7F8Gkunci").digest("hex");
    expect(hitungSignature(t, "kunci")).toBe(harap);
  });
  it("cocok → valid; beda kunci, beda nominal, kosong, atau panjang berbeda → tidak valid", () => {
    const sig = hitungSignature(t, "kunci");
    expect(signatureValid(sig, t, "kunci")).toBe(true);
    expect(signatureValid(sig.toUpperCase(), t, "kunci")).toBe(true);
    expect(signatureValid(sig, t, "kunci-lain")).toBe(false);
    expect(signatureValid(sig, { ...t, nominal: 1 }, "kunci")).toBe(false);
    expect(signatureValid(null, t, "kunci")).toBe(false);
    expect(signatureValid("abc", t, "kunci")).toBe(false);
    expect(signatureValid(sig, t, "")).toBe(false);
  });
});
