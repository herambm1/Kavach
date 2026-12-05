/**
 * Detectif.ai adapter (Aletheia deepfake voice detection + Eidos speaker verification).
 * Implemented from DETECTIF.md. Never throws into the guard loop: every outcome is a typed result.
 */

const TIMEOUT_MS = 15000;
/** Error codes meaning "not enough speech in this window". Not an error, just no reading. */
const NO_SPEECH_CODES = new Set(["insufficient_speech", "audio_too_short", "silent_audio"]);

export type VoiceCheck =
  | {
      status: "ok";
      aiVoiceScore?: number;
      aiVoiceVerdict?: "real" | "fake";
      speakerDecision?: "match" | "no_match";
      similarity?: number;
      creditsLeft?: number;
      /** The enrolled speaker id was not found on Detectif: ask the user to enrol again. */
      reenrol?: boolean;
    }
  | { status: "no_speech" }
  | { status: "unavailable"; reason: string };

export type EnrollResult =
  | { status: "ok"; speechSeconds?: number }
  | { status: "too_short"; message: string }
  | { status: "unavailable"; message: string };

type Fetcher = typeof fetch;
type Json = Record<string, unknown>;

/** Set when a key, scope or credit problem makes further calls pointless this session. */
let disabledReason: string | null = null;

/** Reason voice checks are switched off for this server instance, if any. */
export function voiceChecksDisabled(): string | null {
  return disabledReason;
}

/** Test helper: clear the session-level disable flag. */
export function resetDetectifState(): void {
  disabledReason = null;
}

const baseUrl = () => (process.env.DETECTIF_BASE_URL || "https://platform.detectif.ai").replace(/\/$/, "");

async function post(path: string, form: FormData, fetcher: Fetcher): Promise<{ status: number; body: Json }> {
  const key = process.env.DETECTIF_API_KEY;
  if (!key) return { status: 401, body: { error: { code: "missing_key" } } };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetcher(`${baseUrl()}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Idempotency-Key": crypto.randomUUID() },
      body: form,
      signal: controller.signal,
    });
    const body = (await res.json().catch(() => ({}))) as Json;
    return { status: res.status, body };
  } finally {
    clearTimeout(timer);
  }
}

const errorCode = (body: Json): string => String(((body.error ?? {}) as Json).code ?? "");

/** Map a failed HTTP response to a VoiceCheck, following the error table in DETECTIF.md. */
function mapFailure(status: number, body: Json): VoiceCheck {
  const code = errorCode(body);
  if (status === 422 && NO_SPEECH_CODES.has(code)) return { status: "no_speech" };
  if (status === 402) {
    disabledReason = "out of credits";
    return { status: "unavailable", reason: "Voice checks are out of credits." };
  }
  if (status === 401 || status === 403) {
    disabledReason = "key or permission problem";
    console.error("Detectif rejected the request:", status, code);
    return { status: "unavailable", reason: "Voice checks are not available." };
  }
  // 429, 503, 500, 502, 504 and anything else: skip this window.
  return { status: "unavailable", reason: "Voice check is busy. Skipped this window." };
}

function readDeepfake(deepfake: unknown): Pick<Extract<VoiceCheck, { status: "ok" }>, "aiVoiceScore" | "aiVoiceVerdict"> {
  const d = (deepfake ?? {}) as Json;
  const score = typeof d.score === "number" ? d.score : undefined;
  const verdict = d.verdict === "fake" || d.verdict === "real" ? d.verdict : undefined;
  return { aiVoiceScore: score, aiVoiceVerdict: verdict };
}

function wavForm(wav: Blob): FormData {
  const form = new FormData();
  form.set("file", wav, "audio.wav");
  return form;
}

/** Aletheia: is this speech AI-generated? (DETECTIF.md section 1) */
export async function detectSyntheticVoice(wav: Blob, fetcher: Fetcher = fetch): Promise<VoiceCheck> {
  if (disabledReason) return { status: "unavailable", reason: disabledReason };
  try {
    const { status, body } = await post("/v1/deepfake/detect", wavForm(wav), fetcher);
    if (status !== 200) return mapFailure(status, body);
    const result = (body.result ?? {}) as Json;
    const credits = (body.credits ?? {}) as Json;
    return {
      status: "ok",
      ...readDeepfake(result),
      creditsLeft: typeof credits.balance === "number" ? credits.balance : undefined,
    };
  } catch {
    return { status: "unavailable", reason: "Voice check timed out. Skipped this window." };
  }
}

/** Eidos: does the speaker match an enrolled family voice, plus a deepfake check in the same call (section 3). */
export async function verifySpeakerWithDeepfake(wav: Blob, speakerId: string, fetcher: Fetcher = fetch): Promise<VoiceCheck> {
  if (disabledReason) return { status: "unavailable", reason: disabledReason };
  try {
    const form = wavForm(wav);
    form.set("speaker_id", speakerId);
    form.set("detect_deepfake", "true");
    const { status, body } = await post("/v1/speakers/verify", form, fetcher);
    if (status === 404 && errorCode(body) === "speaker_not_found") {
      const fallback = await detectSyntheticVoice(wav, fetcher);
      return fallback.status === "ok" ? { ...fallback, reenrol: true } : fallback;
    }
    if (status !== 200) {
      // A failed verification can still carry a completed deepfake result in `partial`.
      const partial = ((body.error ?? {}) as Json).partial ?? body.partial;
      const deepfake = ((partial ?? {}) as Json).deepfake;
      if (deepfake && typeof deepfake === "object" && !("error" in (deepfake as Json))) {
        return { status: "ok", ...readDeepfake(deepfake) };
      }
      return mapFailure(status, body);
    }
    const result = (body.result ?? {}) as Json;
    const decision = result.decision === "match" || result.decision === "no_match" ? result.decision : undefined;
    const deepfake = body.deepfake as Json | null | undefined;
    return {
      status: "ok",
      speakerDecision: decision,
      similarity: typeof result.similarity === "number" ? result.similarity : undefined,
      ...(deepfake && !("error" in deepfake) ? readDeepfake(deepfake) : {}),
    };
  } catch {
    return { status: "unavailable", reason: "Voice check timed out. Skipped this window." };
  }
}

/** Eidos: enrol a family voice (section 2). Needs 15-60 s with at least 10 s of clear speech. */
export async function enrollSpeaker(wav: Blob, speakerId: string, displayName: string, fetcher: Fetcher = fetch): Promise<EnrollResult> {
  if (disabledReason) return { status: "unavailable", message: "Voice features are not available right now." };
  try {
    const form = wavForm(wav);
    form.set("speaker_id", speakerId);
    if (displayName) form.set("display_name", displayName.slice(0, 128));
    const { status, body } = await post("/v1/speakers/enroll", form, fetcher);
    if (status === 200 || status === 201) {
      const quality = (body.quality ?? {}) as Json;
      return { status: "ok", speechSeconds: typeof quality.speech_seconds === "number" ? quality.speech_seconds : undefined };
    }
    if (status === 422) return { status: "too_short", message: "Please read a bit longer, clearly, in a quiet room." };
    if (status === 409) return { status: "unavailable", message: "This voice already has the most samples allowed." };
    const mapped = mapFailure(status, body);
    return { status: "unavailable", message: mapped.status === "unavailable" ? mapped.reason : "Could not save the voice." };
  } catch {
    return { status: "unavailable", message: "Saving the voice timed out. Please try again." };
  }
}

/** Convert a VoiceCheck into the numeric/boolean signals used by fusion. */
export function voiceSignals(check: VoiceCheck | null): { aiVoice?: number; speakerMismatch?: boolean } {
  if (!check || check.status !== "ok") return {};
  const flagged = check.aiVoiceVerdict === "fake" || (check.aiVoiceScore ?? 0) >= 0.6;
  return {
    aiVoice: flagged ? check.aiVoiceScore : undefined,
    speakerMismatch: check.speakerDecision === "no_match" ? true : undefined,
  };
}
