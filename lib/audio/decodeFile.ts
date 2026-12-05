import { chunkSamples } from "../wav";

export const TARGET_RATE = 16000;
export const CHUNK_SECONDS = 10;
const MAX_SECONDS = 180;

/** Decode any audio or video file the browser understands into mono 16 kHz PCM, capped at 3 minutes. */
export async function decodeToPcm(data: ArrayBuffer): Promise<Float32Array> {
  const ctx = new AudioContext({ sampleRate: TARGET_RATE });
  try {
    const buffer = await ctx.decodeAudioData(data);
    const length = Math.min(buffer.length, MAX_SECONDS * TARGET_RATE);
    const mono = new Float32Array(length);
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const channel = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) mono[i] += channel[i] / buffer.numberOfChannels;
    }
    return mono;
  } finally {
    void ctx.close();
  }
}

/** Decode a file and split it into 10 second pieces (a final piece under 2 s is merged into the previous one). */
export async function decodeFileToChunks(data: ArrayBuffer): Promise<Float32Array[]> {
  const pcm = await decodeToPcm(data);
  const chunks = chunkSamples(pcm, CHUNK_SECONDS * TARGET_RATE);
  if (chunks.length > 1 && chunks[chunks.length - 1].length < 2 * TARGET_RATE) {
    const last = chunks.pop() as Float32Array;
    const prev = chunks.pop() as Float32Array;
    const merged = new Float32Array(prev.length + last.length);
    merged.set(prev);
    merged.set(last, prev.length);
    chunks.push(merged);
  }
  return chunks;
}
