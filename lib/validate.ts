/** Input validation shared by API routes. Pure functions so they can be unit tested. */

export const MAX_AUDIO_BYTES = 1_500_000;
export const MAX_FRAME_BYTES = 500_000;
export const MAX_CONTEXT_CHARS = 4000;
export const TOPIC_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
export const SPEAKER_ID_PATTERN = /^[A-Za-z0-9_.:-]{1,64}$/;

/** True when the bytes start with a RIFF/WAVE header. */
export function isWav(bytes: Uint8Array): boolean {
  if (bytes.length < 44) return false;
  const text = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  return text(0, 4) === "RIFF" && text(8, 12) === "WAVE";
}

/** True when the bytes start with the JPEG magic number. */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** Validate an ntfy topic name. */
export function isValidTopic(topic: unknown): topic is string {
  return typeof topic === "string" && TOPIC_PATTERN.test(topic);
}

/** Validate a Detectif speaker id. */
export function isValidSpeakerId(id: unknown): id is string {
  return typeof id === "string" && SPEAKER_ID_PATTERN.test(id);
}

/** Trim rolling context to the allowed length, keeping the most recent text. */
export function clampContext(context: unknown): string {
  if (typeof context !== "string") return "";
  return context.length > MAX_CONTEXT_CHARS ? context.slice(-MAX_CONTEXT_CHARS) : context;
}
