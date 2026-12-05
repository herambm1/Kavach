import { NextResponse } from "next/server";
import { fuse } from "@/lib/fusion";
import { analyzeChunk } from "@/lib/gemini";
import { allow, clientKey } from "@/lib/rateLimit";
import type { AnalyzeResponse, Signals } from "@/lib/types";
import { clampContext, isJpeg, isWav, MAX_AUDIO_BYTES, MAX_FRAME_BYTES } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 30;

const fail = (message: string, status: number) => NextResponse.json({ error: message }, { status });

async function readFile(form: FormData, field: string, maxBytes: number): Promise<Uint8Array | null | "too_big"> {
  const value = form.get(field);
  if (!(value instanceof File) || value.size === 0) return null;
  if (value.size > maxBytes) return "too_big";
  return new Uint8Array(await value.arrayBuffer());
}

/** POST /api/analyze: analyse one 10 s chunk and return the fused verdict. */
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

  const frame = await readFile(form, "frame", MAX_FRAME_BYTES);
  if (frame === "too_big") return fail("Video frame is too large.", 413);
  if (frame && !isJpeg(frame)) return fail("The frame must be a JPEG image.", 400);

  const started = Date.now();
  const unavailable: string[] = [];
  let gemini;
  try {
    gemini = await analyzeChunk({ wav: audio, frameJpeg: frame ?? undefined, context: clampContext(form.get("context")) });
  } catch (error) {
    console.error("Gemini analysis failed:", error instanceof Error ? error.message : "unknown error");
    return fail("The scam-script check is unavailable right now.", 502);
  }

  const signals: Signals = {
    language: gemini.scamScore,
    aiFace: frame ? gemini.fakeVideoScore : undefined,
    tactics: gemini.tactics,
  };
  if (!frame) unavailable.push("suspicious_video");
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
    unavailable,
    latencyMs: Date.now() - started,
  };
  return NextResponse.json(body);
}
