import type { Level, SignalName, VoiceReport } from "./types";

/**
 * Extra sentence appended to the reason when the voice itself is suspicious.
 * `familyName` is the enrolled person's label, if the user saved one.
 */
export function voiceAdvice(voice: VoiceReport | null | undefined, familyName?: string): string {
  if (!voice || voice.status !== "ok") return "";
  const mismatch = voice.speakerDecision === "no_match";
  const aiVoice = (voice.aiVoiceScore ?? 0) >= 0.6;
  if (!mismatch && !aiVoice) return "";
  const who = familyName ? ` ${familyName}` : " them";
  return `This voice may be a fake AI copy. Hang up and call${who} on their saved number.`;
}

const RANK = { listening: 0, warning: 1, scam: 2 } as const;

/** The higher of two levels. */
export function maxLevel(a: Level, b: Level): Level {
  return RANK[a] >= RANK[b] ? a : b;
}

/**
 * Plain headline for a level. A caution that comes only from the voice check must not claim the
 * words were a scam, so it says what was actually found.
 */
export function headlineFor(level: Level, firedSignals: readonly SignalName[]): string {
  if (level === "scam") return "Scam signs were found.";
  if (level === "warning") {
    const voiceOnly = firedSignals.length > 0 && firedSignals.every((s) => s === "ai_voice" || s === "family_voice");
    return voiceOnly ? "Be careful. This voice may be an AI copy." : "Be careful. This call has scam signs.";
  }
  return "Listening for scam signs";
}
