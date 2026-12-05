/** Shared types for Kavach detection, used by server routes and client UI. */

export const TACTICS = [
  "authority_impersonation",
  "threat_arrest_legal",
  "urgency_deadline",
  "secrecy_isolation",
  "money_transfer_request",
  "otp_or_credentials_request",
  "remote_access_app",
  "emotional_family_emergency",
  "too_good_offer",
  "fake_video_setup",
] as const;

export type Tactic = (typeof TACTICS)[number];

export type Level = "listening" | "warning" | "scam";

/** Structured output of one Gemini analysis call (one 10 s chunk). */
export interface GeminiResult {
  /** Transcript in English (translated if needed). */
  transcript: string;
  /** Detected spoken language. */
  language: string;
  /** 0..1 scam likelihood from language and visuals. */
  scamScore: number;
  /** 0..1 likelihood the video frame is staged or fake (0 when no frame). */
  fakeVideoScore: number;
  tactics: Tactic[];
  claimedIdentity: string | null;
  demand: string | null;
  visualRedFlags: string[];
  /** At most 15 words, written for a scared elderly user. */
  reasonPlain: string;
}

/** Inputs to the fusion rules. */
export interface Signals {
  language?: number;
  aiVoice?: number;
  aiFace?: number;
  speakerMismatch?: boolean;
  tactics: Tactic[];
}

export interface FusionResult {
  level: Level;
  firedSignals: SignalName[];
}

export type SignalName = "scam_script" | "ai_voice" | "suspicious_video" | "family_voice";

/** What the voice checks (Detectif) did for one chunk. */
export interface VoiceReport {
  status: "ok" | "no_speech" | "unavailable" | "skipped";
  aiVoiceScore?: number;
  speakerDecision?: "match" | "no_match";
  /** The saved family voice is missing on the server: enrol again. */
  reenrol?: boolean;
}

/** Response body of POST /api/analyze. */
export interface AnalyzeResponse {
  level: Level;
  firedSignals: SignalName[];
  signals: Signals;
  tactics: Tactic[];
  reasonPlain: string;
  transcript: string;
  claimedIdentity: string | null;
  demand: string | null;
  visualRedFlags: string[];
  voice: VoiceReport;
  /** Checks that could not run, e.g. "ai_voice". */
  unavailable: string[];
  latencyMs: number;
}
