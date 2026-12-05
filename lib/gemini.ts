import { GoogleGenAI, Type } from "@google/genai";
import { buildUserPrompt, SYSTEM_PROMPT } from "./prompts";
import { TACTICS, type GeminiResult, type Tactic } from "./types";

/** Real speech chunks take 5-10 s on Flash; 20 s stays inside the 30 s function limit. */
const TIMEOUT_MS = 20000;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    transcript: { type: Type.STRING },
    language: { type: Type.STRING },
    scamScore: { type: Type.NUMBER },
    fakeVideoScore: { type: Type.NUMBER },
    tactics: { type: Type.ARRAY, items: { type: Type.STRING, enum: [...TACTICS] } },
    claimedIdentity: { type: Type.STRING, nullable: true },
    demand: { type: Type.STRING, nullable: true },
    visualRedFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
    reasonPlain: { type: Type.STRING },
  },
  required: ["transcript", "language", "scamScore", "fakeVideoScore", "tactics", "visualRedFlags", "reasonPlain"],
};

export interface AnalyzeChunkInput {
  /** 16 kHz mono WAV of roughly 10 seconds. */
  wav: Uint8Array;
  /** Optional JPEG of the call video. */
  frameJpeg?: Uint8Array;
  /** Rolling transcript of the last ~60 seconds. */
  context: string;
}

const clamp01 = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
const orNull = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

const REASSURING = /\b(safe|genuine|legit|legitimate|authentic)\b/i;

/** Product rule: never tell a user a call is safe or genuine. Replaces reassuring wording. */
export function sanitizeReason(reason: string): string {
  return REASSURING.test(reason) ? "No scam signs found yet." : reason;
}

/** Coerce raw model JSON into a safe GeminiResult. Exported for tests. */
export function normalizeResult(raw: unknown, hasFrame: boolean): GeminiResult {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const tactics = Array.isArray(r.tactics)
    ? (r.tactics.filter((t): t is Tactic => (TACTICS as readonly string[]).includes(t as string)) as Tactic[])
    : [];
  return {
    transcript: typeof r.transcript === "string" ? r.transcript.trim() : "",
    language: typeof r.language === "string" ? r.language : "unknown",
    scamScore: clamp01(r.scamScore),
    fakeVideoScore: hasFrame ? clamp01(r.fakeVideoScore) : 0,
    tactics: [...new Set(tactics)],
    claimedIdentity: orNull(r.claimedIdentity),
    demand: orNull(r.demand),
    visualRedFlags: hasFrame && Array.isArray(r.visualRedFlags) ? r.visualRedFlags.filter((v) => typeof v === "string").slice(0, 5) : [],
    reasonPlain: typeof r.reasonPlain === "string" ? sanitizeReason(r.reasonPlain.trim()) : "",
  };
}

/**
 * Analyse one audio chunk (and optional video frame) with Gemini and return structured findings.
 * Throws on network, quota or timeout errors; callers decide how to degrade.
 */
export async function analyzeChunk({ wav, frameJpeg, context }: AnalyzeChunkInput): Promise<GeminiResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const ai = new GoogleGenAI({ apiKey });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const parts: Array<Record<string, unknown>> = [
      { text: buildUserPrompt(context, Boolean(frameJpeg)) },
      { inlineData: { mimeType: "audio/wav", data: Buffer.from(wav).toString("base64") } },
    ];
    if (frameJpeg) parts.push({ inlineData: { mimeType: "image/jpeg", data: Buffer.from(frameJpeg).toString("base64") } });

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.2,
        abortSignal: controller.signal,
      },
    });
    return normalizeResult(JSON.parse(response.text ?? "{}"), Boolean(frameJpeg));
  } finally {
    clearTimeout(timer);
  }
}
