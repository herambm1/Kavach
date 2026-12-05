import { beforeEach, describe, expect, it } from "vitest";
import { detectSyntheticVoice, enrollSpeaker, resetDetectifState, verifySpeakerWithDeepfake, voiceChecksDisabled, voiceSignals } from "./detectif";

const wav = new Blob([new Uint8Array(100)], { type: "audio/wav" });
const reply = (status: number, body: unknown): typeof fetch => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

beforeEach(() => {
  process.env.DETECTIF_API_KEY = "test-key";
  resetDetectifState();
});

describe("detectSyntheticVoice", () => {
  it("maps a fake verdict", async () => {
    const r = await detectSyntheticVoice(wav, reply(200, { result: { verdict: "fake", score: 0.91 }, credits: { balance: 12 } }));
    expect(r).toMatchObject({ status: "ok", aiVoiceVerdict: "fake", aiVoiceScore: 0.91, creditsLeft: 12 });
  });

  it("treats insufficient speech as no reading, not an error", async () => {
    expect(await detectSyntheticVoice(wav, reply(422, { error: { code: "insufficient_speech" } }))).toEqual({ status: "no_speech" });
  });

  it("disables checks for the session on 402 and 401", async () => {
    expect((await detectSyntheticVoice(wav, reply(402, { error: { code: "insufficient_credits" } }))).status).toBe("unavailable");
    expect(voiceChecksDisabled()).toBe("out of credits");
    resetDetectifState();
    await detectSyntheticVoice(wav, reply(401, {}));
    expect(voiceChecksDisabled()).not.toBeNull();
  });

  it("skips busy and server errors without disabling", async () => {
    for (const status of [429, 503, 500, 502, 504]) {
      expect((await detectSyntheticVoice(wav, reply(status, {}))).status).toBe("unavailable");
    }
    expect(voiceChecksDisabled()).toBeNull();
  });

  it("never throws on network failure", async () => {
    const boom = (async () => {
      throw new Error("network");
    }) as typeof fetch;
    expect((await detectSyntheticVoice(wav, boom)).status).toBe("unavailable");
  });
});

describe("verifySpeakerWithDeepfake", () => {
  it("returns speaker decision and deepfake result from one call", async () => {
    const r = await verifySpeakerWithDeepfake(wav, "kavach-x", reply(200, { result: { decision: "no_match", similarity: 0.2 }, deepfake: { verdict: "fake", score: 0.88 } }));
    expect(r).toMatchObject({ status: "ok", speakerDecision: "no_match", similarity: 0.2, aiVoiceVerdict: "fake", aiVoiceScore: 0.88 });
  });

  it("reads the partial deepfake result when verification fails", async () => {
    const r = await verifySpeakerWithDeepfake(wav, "kavach-x", reply(422, { error: { code: "x", partial: { deepfake: { verdict: "real", score: 0.1 } } } }));
    expect(r).toMatchObject({ status: "ok", aiVoiceVerdict: "real" });
  });

  it("falls back to plain detection and asks to re-enrol when the speaker is missing", async () => {
    let calls = 0;
    const f = (async () => {
      calls++;
      return calls === 1
        ? new Response(JSON.stringify({ error: { code: "speaker_not_found" } }), { status: 404 })
        : new Response(JSON.stringify({ result: { verdict: "real", score: 0.05 } }), { status: 200 });
    }) as typeof fetch;
    expect(await verifySpeakerWithDeepfake(wav, "kavach-x", f)).toMatchObject({ status: "ok", reenrol: true, aiVoiceVerdict: "real" });
  });
});

describe("enrollSpeaker", () => {
  it("returns plain words for a short recording", async () => {
    const r = await enrollSpeaker(wav, "kavach-x", "Son", reply(422, { error: { code: "insufficient_speech" } }));
    expect(r).toMatchObject({ status: "too_short" });
  });

  it("returns speech seconds on success", async () => {
    expect(await enrollSpeaker(wav, "kavach-x", "Son", reply(200, { quality: { speech_seconds: 18 } }))).toEqual({ status: "ok", speechSeconds: 18 });
  });
});

describe("voiceSignals", () => {
  it("flags fake verdicts and high scores only", () => {
    expect(voiceSignals({ status: "ok", aiVoiceVerdict: "fake", aiVoiceScore: 0.9 })).toEqual({ aiVoice: 0.9, speakerMismatch: undefined });
    expect(voiceSignals({ status: "ok", aiVoiceVerdict: "real", aiVoiceScore: 0.2 }).aiVoice).toBeUndefined();
    expect(voiceSignals({ status: "ok", aiVoiceVerdict: "real", aiVoiceScore: 0.65 }).aiVoice).toBe(0.65);
    expect(voiceSignals({ status: "ok", speakerDecision: "no_match" }).speakerMismatch).toBe(true);
    expect(voiceSignals({ status: "no_speech" })).toEqual({});
  });
});
