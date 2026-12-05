"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { LevelMeter } from "./LevelMeter";
import { startRecording, type Recorder } from "@/lib/audio/record";
import { TARGET_RATE } from "@/lib/audio/decodeFile";
import { randomId, saveSettings, type Settings } from "@/lib/storage";
import { encodeWav } from "@/lib/wav";

const PASSAGE =
  "Namaste. This is my voice, and I am saving it so that Kavach can tell it apart from a fake. " +
  "Today the weather is pleasant, and I am sitting at home with a cup of tea. " +
  "On Sunday we usually have lunch together, and in the evening we walk to the market to buy fruit and vegetables. " +
  "If anyone ever calls me asking for money in a hurry, I will hang up and call my family on their saved number.";

const MIN_SECONDS = 20;
const MAX_SECONDS = 55;

/** Record a family member reading a passage, then save it to Detectif Eidos for later comparison. */
export function VoiceEnroll({ settings }: { settings: Settings }) {
  const [label, setLabel] = useState("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(24).fill(0));
  const [wav, setWav] = useState<Uint8Array | null>(null);
  const [url, setUrl] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [message, setMessage] = useState("");
  const recorder = useRef<Recorder | null>(null);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  const finish = async () => {
    const r = recorder.current;
    if (!r) return;
    recorder.current = null;
    setRecording(false);
    const pcm = await r.stop();
    const bytes = encodeWav(pcm, TARGET_RATE);
    setWav(bytes);
    setUrl(URL.createObjectURL(new Blob([bytes as BlobPart], { type: "audio/wav" })));
    if (pcm.length / TARGET_RATE < MIN_SECONDS) setMessage("That was a bit short. Please read for at least 20 seconds.");
  };

  useEffect(() => {
    if (recording && seconds >= MAX_SECONDS) void finish();
  });

  const begin = async () => {
    setMessage("");
    setState("idle");
    setWav(null);
    setUrl("");
    setSeconds(0);
    try {
      recorder.current = await startRecording((v) => setLevels((p) => [...p.slice(1), v]));
      setRecording(true);
    } catch {
      setMessage("Kavach could not use the microphone. Please allow microphone access and try again.");
      setState("failed");
    }
  };

  const save = async () => {
    if (!wav) return;
    setState("saving");
    setMessage("");
    const speakerId = randomId("kavach-", 10);
    const form = new FormData();
    form.set("audio", new Blob([wav as BlobPart], { type: "audio/wav" }), "voice.wav");
    form.set("speakerId", speakerId);
    form.set("label", label.trim() || "Family member");
    try {
      const res = await fetch("/api/enroll", { method: "POST", body: form });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState("failed");
        setMessage(body.error ?? "The voice could not be saved.");
        return;
      }
      saveSettings({ ...settings, enrolled: [{ label: label.trim() || "Family member", speakerId }] });
      setState("saved");
    } catch {
      setState("failed");
      setMessage("The voice could not be saved. Check your internet connection.");
    }
  };

  const tooShort = wav !== null && wav.length / 2 / TARGET_RATE < MIN_SECONDS;
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div>
      <p className="mt-2 max-w-[64ch] text-ink-2">
        If a caller sounds like this person, Kavach can tell you when the voice does not match. Ask them to read this aloud, in a quiet room.
      </p>
      <label className="mt-4 block">
        <span className="font-medium">Whose voice is this?</span>
        <input
          className="mt-1 h-14 w-full max-w-[420px] rounded-control border border-ink bg-paper px-3 text-[19px]"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="For example: Rohan"
          autoComplete="off"
        />
      </label>
      <blockquote className="mt-6 max-w-[64ch] border-l-4 border-ink pl-5 font-display text-[24px] leading-[36px]">{PASSAGE}</blockquote>

      <div className="mt-6 flex flex-wrap items-center gap-6">
        {recording ? (
          <Button onClick={() => void finish()}>Stop recording</Button>
        ) : (
          <Button onClick={() => void begin()}>{wav ? "Record again" : "Record →"}</Button>
        )}
        <span className="font-mono text-[24px]">{mm}:{ss}</span>
        {recording && <LevelMeter history={levels} />}
      </div>

      {url && (
        <div className="mt-6">
          <audio controls src={url} className="w-full max-w-[420px]" />
          <div className="mt-4">
            <Button onClick={() => void save()} disabled={state === "saving" || tooShort}>
              {state === "saving" ? "Saving" : "Save voice"}
            </Button>
          </div>
        </div>
      )}
      {message && <p role="alert" className="mt-4 text-signal">{message}</p>}

      {(state === "saved" || settings.enrolled.length > 0) && (
        <dl className="mt-8 max-w-[420px] border-y border-rule py-3" aria-live="polite">
          <dt className="label-mono text-confirm">{state === "saved" ? "VOICE SAVED" : "SAVED VOICE"}</dt>
          <dd className="mt-1">{settings.enrolled[0]?.label ?? (label || "Family member")}</dd>
        </dl>
      )}
    </div>
  );
}
