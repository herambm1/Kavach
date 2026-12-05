import { describe, expect, it } from "vitest";
import { fuse } from "./fusion";

describe("fuse", () => {
  it("stays listening for calm conversation", () => {
    expect(fuse({ language: 0.1, tactics: [] }).level).toBe("listening");
    expect(fuse({ tactics: [] })).toEqual({ level: "listening", firedSignals: [] });
  });

  it("warns on a single strong signal", () => {
    expect(fuse({ language: 0.78, tactics: ["authority_impersonation"] }).level).toBe("warning");
    expect(fuse({ aiVoice: 0.85, tactics: [] }).level).toBe("warning");
    expect(fuse({ speakerMismatch: true, tactics: [] }).level).toBe("warning");
  });

  it("warns on two medium signals but not one", () => {
    expect(fuse({ language: 0.55, tactics: [] }).level).toBe("listening");
    expect(fuse({ language: 0.55, aiVoice: 0.65, tactics: [] }).level).toBe("warning");
  });

  it("raises scam on two strong signals", () => {
    const r = fuse({ language: 0.8, aiVoice: 0.9, tactics: [] });
    expect(r.level).toBe("scam");
    expect(r.firedSignals).toEqual(["scam_script", "ai_voice"]);
  });

  it("raises scam on one strong plus one medium", () => {
    expect(fuse({ language: 0.8, aiFace: 0.65, tactics: [] }).level).toBe("scam");
  });

  it("raises scam on a very confident script that asks for money, OTP or remote access", () => {
    expect(fuse({ language: 0.92, tactics: ["money_transfer_request"] }).level).toBe("scam");
    expect(fuse({ language: 0.92, tactics: ["otp_or_credentials_request"] }).level).toBe("scam");
    expect(fuse({ language: 0.92, tactics: ["remote_access_app"] }).level).toBe("scam");
    expect(fuse({ language: 0.92, tactics: ["authority_impersonation"] }).level).toBe("warning");
    expect(fuse({ language: 0.85, tactics: ["money_transfer_request"] }).level).toBe("warning");
  });

  it("treats a speaker mismatch as a strong signal", () => {
    expect(fuse({ language: 0.8, speakerMismatch: true, tactics: [] }).level).toBe("scam");
  });
});
