import { describe, expect, it } from "vitest";
import { normalizeResult, sanitizeReason } from "./gemini";

describe("normalizeResult", () => {
  it("clamps scores, drops unknown tactics and de-duplicates", () => {
    const r = normalizeResult(
      { transcript: " hi ", scamScore: 4, fakeVideoScore: -1, tactics: ["secrecy_isolation", "bogus", "secrecy_isolation"], reasonPlain: "x" },
      true,
    );
    expect(r.scamScore).toBe(1);
    expect(r.fakeVideoScore).toBe(0);
    expect(r.tactics).toEqual(["secrecy_isolation"]);
    expect(r.transcript).toBe("hi");
  });

  it("ignores video fields when there is no frame", () => {
    const r = normalizeResult({ fakeVideoScore: 0.9, visualRedFlags: ["uniform"] }, false);
    expect(r.fakeVideoScore).toBe(0);
    expect(r.visualRedFlags).toEqual([]);
  });

  it("survives garbage input", () => {
    const r = normalizeResult(null, false);
    expect(r.scamScore).toBe(0);
    expect(r.claimedIdentity).toBeNull();
    expect(r.tactics).toEqual([]);
  });

  it("never lets reassuring words through", () => {
    expect(sanitizeReason("Completely safe call.")).toBe("No scam signs found yet.");
    expect(sanitizeReason("Fake police demand money.")).toBe("Fake police demand money.");
  });
});
