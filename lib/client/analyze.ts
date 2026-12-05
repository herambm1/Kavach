import type { AnalyzeResponse } from "../types";
import { concatFloat32, encodeWav } from "../wav";
import { TARGET_RATE } from "../audio/decodeFile";

export interface AnalyzeOptions {
  /** Rolling transcript of the last ~60 s. */
  context: string;
  frame?: Blob | null;
  /** Previous chunk, joined with this one to form the 20 s window Detectif needs. */
  previous?: Float32Array | null;
  /** Spend a voice-check credit on this chunk. */
  runVoiceCheck?: boolean;
  /** Enrolled family voice to compare against. */
  speakerId?: string;
  signal?: AbortSignal;
}

/** Send one chunk of 16 kHz PCM to /api/analyze. Throws an Error with a plain message on failure. */
export async function analyzePcm(pcm: Float32Array, { context, frame, previous, runVoiceCheck, speakerId, signal }: AnalyzeOptions): Promise<AnalyzeResponse> {
  const form = new FormData();
  form.set("audio", new Blob([encodeWav(pcm, TARGET_RATE) as BlobPart], { type: "audio/wav" }), "chunk.wav");
  form.set("context", context);
  if (frame) form.set("frame", frame, "frame.jpg");
  if (runVoiceCheck && previous) {
    form.set("window", new Blob([encodeWav(concatFloat32([previous, pcm]), TARGET_RATE) as BlobPart], { type: "audio/wav" }), "window.wav");
    form.set("runVoiceCheck", "true");
    if (speakerId) form.set("speakerId", speakerId);
  }
  const response = await fetch("/api/analyze", { method: "POST", body: form, signal });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? "The check could not be completed.");
  }
  return (await response.json()) as AnalyzeResponse;
}

/** Keep the last ~60 s (six 10 s chunks) of transcript as context for the next call. */
export function buildContext(transcripts: string[]): string {
  return transcripts.filter(Boolean).slice(-6).join("\n");
}
