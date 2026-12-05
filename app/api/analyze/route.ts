import { NextResponse } from "next/server";
import { detectSyntheticVoice, verifySpeakerWithDeepfake, voiceSignals, type VoiceCheck } from "@/lib/detectif";
import { fuse } from "@/lib/fusion";
import { analyzeChunk } from "@/lib/gemini";
import { allow, clientKey } from "@/lib/rateLimit";
import type { AnalyzeResponse, Signals, VoiceReport } from "@/lib/types";
import { clampContext, isJpeg, isValidSpeakerId, isWav, MAX_AUDIO_BYTES, MAX_FRAME_BYTES } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 30;

const fail = (message: string, status: number) => NextResponse.json({ error: message }, { status });

async function readFile(form: FormData, field: string, maxBytes: number): Promise<Uint8Array | null | "too_big"> {
  const value = form.get(field);
  if (!(value instanceof File) || value.size === 0) return null;
  if (value.size > maxBytes) return "too_big";
  return new Uint8Array(await value.arrayBuffer());
}

function toReport(check: VoiceCheck | null): VoiceReport {
  if (!check) return { status: "skipped" };
  if (check.status !== "ok") return { status: check.status };
  return { status: "ok", aiVoiceScore: check.aiVoiceScore, speakerDecision: check.speakerDecision, reenrol: check.reenrol };
}

/** POST /api/analyze: analyse one 10 s chunk (Gemini) and, when asked, a 20 s window (Detectif), then fuse. */
export async function POST(request: Request) {
  if (!allow(`analyze:${clientKey(request.headers)}`, 90, 60_000)) return fail("Too many requests. Please slow down.", 429);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Expected multipart form data.", 400);
  }

  const audio = await readFile(form, "audio", MAX_AUDIO_BYTES);
  if (audio === "too_big") return fail("Audio chunk is too large.", 413);
  if (!audio || !isWav(audio)) return fail("Send a WAV file in the 'audio' field.", 400);

  const windowAudio = await readFile(form, "window", MAX_AUDIO_BYTES);
  if (windowAudio === "too_big") return fail("Audio window is too large.", 413);
  if (windowAudio && !isWav(windowAudio)) return fail("The window must be a WAV file.", 400);

  const frame = await readFile(form, "frame", MAX_FRAME_BYTES);
  if (frame === "too_big") return fail("Video frame is too large.", 413);
  if (frame && !isJpeg(frame)) return fail("The frame must be a JPEG image.", 400);

  const speakerRaw = form.get("speakerId");
  const speakerId = typeof speakerRaw === "string" && speakerRaw ? speakerRaw : null;
  if (speakerId && !isValidSpeakerId(speakerId)) return fail("The saved voice id is not valid.", 400);
  const runVoiceCheck = form.get("runVoiceCheck") === "true";

  const started = Date.now();
  const voiceWav = new Blob([(windowAudio ?? audio) as BlobPart], { type: "audio/wav" });
  const voicePromise: Promise<VoiceCheck | null> = runVoiceCheck
    ? speakerId
      ? verifySpeakerWithDeepfake(voiceWav, speakerId)
      : detectSyntheticVoice(voiceWav)
    : Promise.resolve(null);

  const [geminiOutcome, voiceOutcome] = await Promise.allSettled([
    analyzeChunk({ wav: audio, frameJpeg: frame ?? undefined, context: clampContext(form.get("context")) }),
    voicePromise,
  ]);

  if (geminiOutcome.status === "rejected") {
    const reason = geminiOutcome.reason;
    console.error("Gemini analysis failed:", reason instanceof Error ? reason.message : "unknown error");
    return fail("The scam-script check is unavailable right now.", 502);
  }
  const gemini = geminiOutcome.value;
  const voice = voiceOutcome.status === "fulfilled" ? voiceOutcome.value : null;

  const unavailable: string[] = [];
  if (!frame) unavailable.push("suspicious_video");
  if (voice?.status === "unavailable") unavailable.push("ai_voice");
  if (voice?.status === "unavailable" && speakerId) unavailable.push("family_voice");

  const signals: Signals = {
    language: gemini.scamScore,
    aiFace: frame ? gemini.fakeVideoScore : undefined,
    ...voiceSignals(voice),
    tactics: gemini.tactics,
  };
  const { level, firedSignals } = fuse(signals);

  const body: AnalyzeResponse = {
    level,
    firedSignals,
    signals,
    tactics: gemini.tactics,
    reasonPlain: gemini.reasonPlain,
    transcript: gemini.transcript,
    claimedIdentity: gemini.claimedIdentity,
    demand: gemini.demand,
    visualRedFlags: gemini.visualRedFlags,
    voice: toReport(voice),
    unavailable,
    latencyMs: Date.now() - started,
  };
  return NextResponse.json(body);
}
