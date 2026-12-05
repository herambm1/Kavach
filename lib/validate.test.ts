import { describe, expect, it } from "vitest";
import { encodeWav } from "./wav";
import { clampContext, isJpeg, isValidSpeakerId, isValidTopic, isWav } from "./validate";

describe("validators", () => {
  it("recognises WAV and rejects other bytes", () => {
    expect(isWav(encodeWav(new Float32Array(10), 16000))).toBe(true);
    expect(isWav(new Uint8Array(100))).toBe(false);
    expect(isWav(new Uint8Array(4))).toBe(false);
  });

  it("recognises JPEG", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
    expect(isJpeg(new Uint8Array([1, 2, 3, 4]))).toBe(false);
  });

  it("validates ntfy topics", () => {
    expect(isValidTopic("kavach-family_01")).toBe(true);
    expect(isValidTopic("short")).toBe(false);
    expect(isValidTopic("has space in it")).toBe(false);
    expect(isValidTopic("../etc/passwd")).toBe(false);
    expect(isValidTopic(42)).toBe(false);
  });

  it("validates speaker ids", () => {
    expect(isValidSpeakerId("kavach-a1b2c3d4e5")).toBe(true);
    expect(isValidSpeakerId("bad id")).toBe(false);
    expect(isValidSpeakerId("")).toBe(false);
  });

  it("keeps the most recent context", () => {
    expect(clampContext("a".repeat(5000) + "END").endsWith("END")).toBe(true);
    expect(clampContext("a".repeat(5000)).length).toBe(4000);
    expect(clampContext(undefined)).toBe("");
  });
});
