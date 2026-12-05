import { describe, expect, it } from "vitest";
import { voiceAdvice } from "./advice";

describe("voiceAdvice", () => {
  it("is empty when the voice looks fine or was not checked", () => {
    expect(voiceAdvice(null)).toBe("");
    expect(voiceAdvice({ status: "skipped" })).toBe("");
    expect(voiceAdvice({ status: "ok", aiVoiceScore: 0.1, speakerDecision: "match" })).toBe("");
  });

  it("warns about a fake AI copy on a speaker mismatch or high AI score", () => {
    expect(voiceAdvice({ status: "ok", speakerDecision: "no_match" }, "Rohan")).toBe(
      "This voice may be a fake AI copy. Hang up and call Rohan on their saved number.",
    );
    expect(voiceAdvice({ status: "ok", aiVoiceScore: 0.9 })).toContain("call them on their saved number");
  });
});

import { headlineFor, maxLevel } from "./advice";

describe("headlineFor and maxLevel", () => {
  it("does not call a voice-only caution a scam script", () => {
    expect(headlineFor("warning", ["ai_voice"])).toBe("Be careful. This voice may be an AI copy.");
    expect(headlineFor("warning", ["scam_script"])).toBe("Be careful. This call has scam signs.");
    expect(headlineFor("warning", ["scam_script", "ai_voice"])).toBe("Be careful. This call has scam signs.");
    expect(headlineFor("scam", [])).toBe("Scam signs were found.");
  });

  it("keeps the highest level", () => {
    expect(maxLevel("listening", "warning")).toBe("warning");
    expect(maxLevel("scam", "warning")).toBe("scam");
  });
});
