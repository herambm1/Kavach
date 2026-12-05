import { describe, expect, it } from "vitest";
import { chunkSamples, concatFloat32, downsample, encodeWav, isSilent, rms } from "./wav";

describe("wav helpers", () => {
  it("downsamples 48 kHz to 16 kHz by a factor of three", () => {
    const input = new Float32Array(4800).fill(0.5);
    const out = downsample(input, 48000, 16000);
    expect(out.length).toBe(1600);
    expect(out[10]).toBeCloseTo(0.5);
  });

  it("returns the input unchanged when rates match and rejects upsampling", () => {
    const input = new Float32Array(10);
    expect(downsample(input, 16000, 16000)).toBe(input);
    expect(() => downsample(input, 8000, 16000)).toThrow();
  });

  it("writes a valid 16 kHz mono 16-bit WAV header", () => {
    const wav = encodeWav(new Float32Array(160), 16000);
    const view = new DataView(wav.buffer);
    const tag = (o: number) => String.fromCharCode(...wav.subarray(o, o + 4));
    expect(tag(0)).toBe("RIFF");
    expect(tag(8)).toBe("WAVE");
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16000);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(320);
    expect(wav.length).toBe(44 + 320);
  });

  it("clips out-of-range samples", () => {
    const wav = encodeWav(new Float32Array([2, -2]), 16000);
    const view = new DataView(wav.buffer);
    expect(view.getInt16(44, true)).toBe(32767);
    expect(view.getInt16(46, true)).toBe(-32768);
  });

  it("computes rms and silence", () => {
    expect(rms(new Float32Array([0.5, -0.5, 0.5, -0.5]))).toBeCloseTo(0.5);
    expect(rms(new Float32Array(0))).toBe(0);
    expect(isSilent(new Float32Array(100))).toBe(true);
    expect(isSilent(new Float32Array(100).fill(0.1))).toBe(false);
  });

  it("concatenates and chunks", () => {
    const joined = concatFloat32([new Float32Array([1, 2]), new Float32Array([3])]);
    expect(Array.from(joined)).toEqual([1, 2, 3]);
    expect(chunkSamples(new Float32Array(25), 10).map((c) => c.length)).toEqual([10, 10, 5]);
  });
});
