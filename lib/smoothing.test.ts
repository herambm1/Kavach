import { describe, expect, it } from "vitest";
import { applyChunk, dismiss, initialSmoothing } from "./smoothing";

describe("smoothing", () => {
  it("shows warnings immediately", () => {
    expect(applyChunk(initialSmoothing, "warning", 1).level).toBe("warning");
  });

  it("downgrades a first raw scam to a warning", () => {
    const s = applyChunk(initialSmoothing, "scam", 2);
    expect(s.level).toBe("warning");
    expect(s.latched).toBe(false);
  });

  it("confirms scam on two consecutive raw scam chunks and latches", () => {
    const s2 = applyChunk(applyChunk(initialSmoothing, "scam", 2), "scam", 2);
    expect(s2.level).toBe("scam");
    expect(applyChunk(s2, "listening", 0).level).toBe("scam");
  });

  it("does not confirm when a calm chunk separates two scam chunks", () => {
    const s = applyChunk(applyChunk(applyChunk(initialSmoothing, "scam", 2), "listening", 0), "scam", 2);
    expect(s.level).toBe("warning");
  });

  it("confirms immediately when three or more signals fire", () => {
    expect(applyChunk(initialSmoothing, "scam", 3).level).toBe("scam");
  });

  it("resets after the user dismisses", () => {
    expect(dismiss()).toEqual(initialSmoothing);
  });
});
