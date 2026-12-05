/**
 * Generates the sample call recordings with Gemini TTS (real AI voices).
 * Run once locally: `npm run samples`. Output: public/samples/<id>.wav (16 kHz mono 16-bit).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { SAMPLE_SCRIPTS } from "./sample-scripts";
import { downsample, encodeWav } from "../lib/wav";

const TTS_RATE = 24000;
const OUT_RATE = 16000;

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  const model = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";
  const outDir = path.join(process.cwd(), "public", "samples");
  mkdirSync(outDir, { recursive: true });

  for (const script of SAMPLE_SCRIPTS) {
    const prompt = "Read this phone conversation naturally, at a realistic pace:\n" +
      script.lines.map((l) => `${l.speaker}: ${l.text}`).join("\n");
    // Plain REST: the SDK rejects speechConfig for this model, the REST API accepts it.
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: Object.entries(script.voices).map(([speaker, voiceName]) => ({
                speaker,
                voiceConfig: { prebuiltVoiceConfig: { voiceName } },
              })),
            },
          },
        },
      }),
    });
    if (!response.ok) throw new Error(`TTS failed for ${script.id}: HTTP ${response.status}`);
    const json = (await response.json()) as { candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[] };
    const data = json.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!data) throw new Error(`No audio returned for ${script.id}: ${JSON.stringify(json).slice(0, 400)}`);
    const pcm = Buffer.from(data, "base64");
    const floats = new Float32Array(pcm.length / 2);
    for (let i = 0; i < floats.length; i++) floats[i] = pcm.readInt16LE(i * 2) / 32768;
    const wav = encodeWav(downsample(floats, TTS_RATE, OUT_RATE), OUT_RATE);
    writeFileSync(path.join(outDir, `${script.id}.wav`), wav);
    console.log(`${script.id}: ${(floats.length / TTS_RATE).toFixed(1)} s`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
