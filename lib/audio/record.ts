import { concatFloat32, downsample, rms } from "../wav";
import { TARGET_RATE } from "./decodeFile";

export interface Recorder {
  /** Stop and resolve with 16 kHz mono PCM. */
  stop: () => Promise<Float32Array>;
}

/** Record the microphone as raw PCM (for enrolling a family voice). Calls `onLevel` with 0..1 loudness. */
export async function startRecording(onLevel: (level: number) => void): Promise<Recorder> {
  const media = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule("/pcm-worklet.js");
  const source = ctx.createMediaStreamSource(media);
  const node = new AudioWorkletNode(ctx, "pcm-forwarder");
  const silent = ctx.createGain();
  silent.gain.value = 0;
  source.connect(node);
  node.connect(silent).connect(ctx.destination);

  const buffers: Float32Array[] = [];
  node.port.onmessage = (event: MessageEvent<Float32Array>) => {
    buffers.push(event.data);
    onLevel(Math.min(1, rms(event.data) * 6));
  };

  return {
    stop: async () => {
      node.port.onmessage = null;
      media.getTracks().forEach((t) => t.stop());
      source.disconnect();
      node.disconnect();
      const pcm = downsample(concatFloat32(buffers), ctx.sampleRate, TARGET_RATE);
      await ctx.close();
      return pcm;
    },
  };
}
