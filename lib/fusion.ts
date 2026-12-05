import type { FusionResult, SignalName, Signals, Tactic } from "./types";

const STRONG = { language: 0.75, aiVoice: 0.8, aiFace: 0.8 } as const;
const MEDIUM = { language: 0.5, aiVoice: 0.6, aiFace: 0.6 } as const;
const CASH_OUT_TACTICS: Tactic[] = ["money_transfer_request", "otp_or_credentials_request", "remote_access_app"];

type Strength = "strong" | "medium" | "none";

function grade(value: number | undefined, strong: number, medium: number): Strength {
  if (value === undefined) return "none";
  if (value >= strong) return "strong";
  if (value >= medium) return "medium";
  return "none";
}

/**
 * Combine independent signals into one level.
 * - scam: two strong signals, or one strong plus one medium, or a very confident script
 *   (language >= 0.9) that also asks for money, an OTP or a remote-access app.
 * - warning: any strong signal, or two medium ones.
 * - listening: everything else.
 */
export function fuse(signals: Signals): FusionResult {
  const graded: [SignalName, Strength][] = [
    ["scam_script", grade(signals.language, STRONG.language, MEDIUM.language)],
    ["ai_voice", grade(signals.aiVoice, STRONG.aiVoice, MEDIUM.aiVoice)],
    ["suspicious_video", grade(signals.aiFace, STRONG.aiFace, MEDIUM.aiFace)],
    ["family_voice", signals.speakerMismatch ? "strong" : "none"],
  ];

  const strong = graded.filter(([, s]) => s === "strong").length;
  const medium = graded.filter(([, s]) => s === "medium").length;
  const firedSignals = graded.filter(([, s]) => s !== "none").map(([name]) => name);

  const confidentCashOut =
    (signals.language ?? 0) >= 0.9 && signals.tactics.some((t) => CASH_OUT_TACTICS.includes(t));

  if (strong >= 2 || (strong >= 1 && medium >= 1) || confidentCashOut) {
    return { level: "scam", firedSignals };
  }
  if (strong >= 1 || medium >= 2) return { level: "warning", firedSignals };
  return { level: "listening", firedSignals };
}
