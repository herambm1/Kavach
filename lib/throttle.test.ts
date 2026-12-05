import { describe, expect, it } from "vitest";
import { shouldRunVoiceCheck } from "./throttle";

describe("shouldRunVoiceCheck", () => {
  it("waits for the first 20 s window", () => {
    expect(shouldRunVoiceCheck(0, 0)).toBe(false);
    expect(shouldRunVoiceCheck(0, 0.9)).toBe(false);
    expect(shouldRunVoiceCheck(1, 0)).toBe(true);
  });

  it("then checks every second chunk", () => {
    expect([2, 3, 4, 5, 6].map((i) => shouldRunVoiceCheck(i, 0))).toEqual([false, true, false, true, false]);
  });

  it("always checks when Gemini is suspicious", () => {
    expect(shouldRunVoiceCheck(2, 0.3)).toBe(true);
    expect(shouldRunVoiceCheck(4, 0.29)).toBe(false);
  });
});
