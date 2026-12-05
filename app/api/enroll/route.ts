import { NextResponse } from "next/server";
import { enrollSpeaker } from "@/lib/detectif";
import { allow, clientKey } from "@/lib/rateLimit";
import { isValidSpeakerId, isWav, MAX_AUDIO_BYTES } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Allow 60 s of 16 kHz 16-bit audio (about 1.9 MB) plus headroom; the Detectif limit is 60 s. */
const MAX_ENROLL_BYTES = Math.max(MAX_AUDIO_BYTES, 2_100_000);

/** POST /api/enroll: save a family voice with Detectif Eidos. Returns { speakerId }. */
export async function POST(request: Request) {
  if (!allow(`enroll:${clientKey(request.headers)}`, 6, 60_000)) {
    return NextResponse.json({ error: "Too many tries. Please wait a minute." }, { status: 429 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }
  const audio = form.get("audio");
  const speakerId = form.get("speakerId");
  const label = String(form.get("label") ?? "").slice(0, 128);
  if (!(audio instanceof File) || audio.size === 0 || audio.size > MAX_ENROLL_BYTES) {
    return NextResponse.json({ error: "The recording is missing or too long." }, { status: 400 });
  }
  const bytes = new Uint8Array(await audio.arrayBuffer());
  if (!isWav(bytes)) return NextResponse.json({ error: "The recording must be a WAV file." }, { status: 400 });
  if (!isValidSpeakerId(speakerId)) return NextResponse.json({ error: "Invalid voice id." }, { status: 400 });

  const result = await enrollSpeaker(new Blob([bytes as BlobPart], { type: "audio/wav" }), speakerId, label);
  if (result.status === "ok") return NextResponse.json({ speakerId, speechSeconds: result.speechSeconds });
  return NextResponse.json({ error: result.message }, { status: result.status === "too_short" ? 422 : 502 });
}
