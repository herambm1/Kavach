import { concatFloat32, downsample, isSilent, rms } from "../wav";
import { CHUNK_SECONDS, TARGET_RATE } from "./decodeFile";

export interface CapturedChunk {
  index: number;
  /** 16 kHz mono PCM, about 10 s. */
  pcm: Float32Array;
  silent: boolean;
  /** True when Kavach's own voice or beep played during this chunk. Must not be analysed. */
  muted: boolean;
}

export interface CaptureHandle {
  stop: () => void;
}

export interface CaptureOptions {
  onChunk: (chunk: CapturedChunk) => void;
  /** Live loudness 0..1 for the level meter. */
  onLevel: (level: number) => void;
  /** Returns true while our own audio is playing. */
  isMuted: () => boolean;
}

/**
 * Capture the audio track of a MediaStream with an AudioWorklet and emit one 16 kHz mono chunk
 * every 10 seconds. Raw PCM is used because Gemini does not accept WebM from MediaRecorder.
 */
export async function startCapture(stream: MediaStream, opts: CaptureOptions): Promise<CaptureHandle> {
  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule("/pcm-worklet.js");
  const source = ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks()));
  const node = new AudioWorkletNode(ctx, "pcm-forwarder");
  // Some browsers only run a worklet that reaches the destination; a zero gain keeps it silent.
  const mute = ctx.createGain();
  mute.gain.value = 0;
  source.connect(node);
  node.connect(mute).connect(ctx.destination);

  const perChunk = CHUNK_SECONDS * ctx.sampleRate;
  let buffers: Float32Array[] = [];
  let length = 0;
  let mutedInChunk = false;
  let index = 0;

  node.port.onmessage = (event: MessageEvent<Float32Array>) => {
    const samples = event.data;
    buffers.push(samples);
    length += samples.length;
    opts.onLevel(Math.min(1, rms(samples) * 6));
    if (opts.isMuted()) mutedInChunk = true;
    if (length >= perChunk) {
      const pcm = downsample(concatFloat32(buffers), ctx.sampleRate, TARGET_RATE);
      opts.onChunk({ index: index++, pcm, silent: isSilent(pcm), muted: mutedInChunk });
      buffers = [];
      length = 0;
      mutedInChunk = false;
    }
  };

  return {
    stop: () => {
      node.port.onmessage = null;
      source.disconnect();
      node.disconnect();
      void ctx.close();
    },
  };
}
