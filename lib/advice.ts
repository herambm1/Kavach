import type { VoiceReport } from "./types";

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
