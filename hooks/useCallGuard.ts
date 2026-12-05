"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { startCapture, type CaptureHandle, type CapturedChunk } from "@/lib/audio/capture";
import { analyzePcm, buildContext } from "@/lib/client/analyze";
import { buildReport, type TimelineEntry } from "@/lib/report";
import { applyChunk, dismiss, initialSmoothing, type SmoothingState } from "@/lib/smoothing";
import { beep, isOwnAudioPlaying, speak, stopSpeaking } from "@/lib/speak";
import { loadSettings } from "@/lib/storage";
import { shouldRunVoiceCheck } from "@/lib/throttle";
import type { AnalyzeResponse, Tactic, VoiceReport } from "@/lib/types";
import { createFrameGrabber, type FrameGrabber } from "@/lib/video/frame";
import type { TranscriptLine } from "@/components/AnnotatedTranscript";

export type GuardStatus = "idle" | "requesting" | "guarding" | "alerted" | "error";

const clock = (d = new Date()) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** True when this browser can capture shared audio and run an AudioWorklet. */
export function isSupported(): boolean {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getDisplayMedia && typeof AudioWorkletNode !== "undefined";
}

/**
 * Live call guard state machine: idle -> requesting -> guarding -> (warning | scam) -> alerted, plus error.
 * Captures shared-screen audio, analyses each 10 s chunk, and applies smoothing so one noisy chunk
 * cannot raise a full alarm. Chunks that overlap our own spoken warning are skipped.
 */
export function useCallGuard() {
  const [status, setStatus] = useState<GuardStatus>("idle");
  const [error, setError] = useState("");
  const [smoothing, setSmoothing] = useState<SmoothingState>(initialSmoothing);
  const [dismissed, setDismissed] = useState(false);
  const [latest, setLatest] = useState<AnalyzeResponse | null>(null);
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [levels, setLevels] = useState<number[]>(() => Array(24).fill(0));
  const [seconds, setSeconds] = useState(0);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertedAt, setAlertedAt] = useState("");
  const [busyAlert, setBusyAlert] = useState(false);

  const capture = useRef<CaptureHandle | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const grabber = useRef<FrameGrabber | null>(null);
  const smoothingRef = useRef<SmoothingState>(initialSmoothing);
  const transcripts = useRef<string[]>([]);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const spoke = useRef(false);
  const previousPcm = useRef<Float32Array | null>(null);
  const lastScore = useRef(0);
  const voiceOff = useRef(false);
  const [voice, setVoice] = useState<VoiceReport | null>(null);
  const [voiceUnavailable, setVoiceUnavailable] = useState(false);

  const teardown = useCallback(() => {
    capture.current?.stop();
    capture.current = null;
    grabber.current?.dispose();
    grabber.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  useEffect(() => () => teardown(), [teardown]);

  // Elapsed timer while guarding.
  useEffect(() => {
    if (status !== "guarding") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  const handleChunk = useCallback(async (chunk: CapturedChunk) => {
    const before = previousPcm.current;
    previousPcm.current = chunk.pcm;
    if (chunk.muted || chunk.silent) return;
    const settings = loadSettings();
    const speakerId = settings.enrolled[0]?.speakerId;
    const runVoiceCheck = !voiceOff.current && before !== null && shouldRunVoiceCheck(chunk.index, lastScore.current);
    const frame = grabber.current ? await grabber.current.grab() : null;
    const result = await analyzePcm(chunk.pcm, { context: buildContext(transcripts.current), frame, previous: before, runVoiceCheck, speakerId });
    transcripts.current.push(result.transcript);
    lastScore.current = result.signals.language ?? 0;
    if (result.unavailable.includes("ai_voice")) {
      voiceOff.current = true;
      setVoiceUnavailable(true);
    }
    if (result.voice.status === "ok") setVoice(result.voice);
    const next = applyChunk(smoothingRef.current, result.level, result.firedSignals.length);
    smoothingRef.current = next;
    setSmoothing(next);
    setLatest(result);
    const now = clock();
    if (result.transcript) {
      setLines((prev) => [...prev.slice(-9), { time: now, text: result.transcript, notes: result.tactics as Tactic[] }]);
    }
    setTimeline((prev) => [
      ...prev,
      { clock: now, level: next.level, tactics: result.tactics, quote: result.transcript, claimedIdentity: result.claimedIdentity, demand: result.demand },
    ]);
  }, []);

  const enqueue = useCallback(
    (chunk: CapturedChunk) => {
      if (chunk.muted || chunk.silent || pending.current >= 2) return; // drop when the network falls behind
      pending.current++;
      queue.current = queue.current
        .then(() => handleChunk(chunk))
        .catch(() => undefined) // a failed chunk never stops the guard loop
        .finally(() => {
          pending.current--;
        });
    },
    [handleChunk],
  );

  /** Ask the browser for a screen or tab with audio and start guarding. */
  const start = useCallback(async () => {
    setError("");
    if (!isSupported()) {
      setError("Please open Kavach in Chrome or Edge on a computer.");
      setStatus("error");
      return;
    }
    setStatus("requesting");
    try {
      const media = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: { echoCancellation: false, noiseSuppression: false },
        // Chrome-only hints, not yet in the TypeScript DOM types.
        ...({ systemAudio: "include", selfBrowserSurface: "exclude", surfaceSwitching: "include" } as object),
      });
      if (media.getAudioTracks().length === 0) {
        media.getTracks().forEach((t) => t.stop());
        setError("No sound was shared. Choose your call window or tab again and turn on Share audio.");
        setStatus("error");
        return;
      }
      stream.current = media;
      grabber.current = createFrameGrabber(media);
      media.getVideoTracks()[0]?.addEventListener("ended", () => {
        teardown();
        setStatus((s) => (s === "guarding" ? "idle" : s));
      });
      smoothingRef.current = initialSmoothing;
      transcripts.current = [];
      spoke.current = false;
      previousPcm.current = null;
      lastScore.current = 0;
      voiceOff.current = false;
      setVoice(null);
      setVoiceUnavailable(false);
      setSmoothing(initialSmoothing);
      setDismissed(false);
      setLines([]);
      setTimeline([]);
      setLatest(null);
      setSeconds(0);
      capture.current = await startCapture(media, {
        onChunk: enqueue,
        onLevel: (v) => setLevels((prev) => [...prev.slice(1), v]),
        isMuted: isOwnAudioPlaying,
      });
      setStatus("guarding");
    } catch (e) {
      teardown();
      const denied = e instanceof DOMException && e.name === "NotAllowedError";
      setError(denied ? "Sharing was cancelled. Press the button and choose your call window or tab." : "Kavach could not start listening. Please try again.");
      setStatus("error");
    }
  }, [enqueue, teardown]);

  /** Stop listening and return to the start screen. */
  const stop = useCallback(() => {
    teardown();
    stopSpeaking();
    setStatus("idle");
  }, [teardown]);

  const level = smoothing.level;

  // Spoken warning and beep, once, when scam is confirmed.
  useEffect(() => {
    if (level === "scam" && status === "guarding" && !spoke.current) {
      spoke.current = true;
      beep();
      speak("Hang up now. This call has scam signs. Real police never arrest anyone on a video call.");
    }
  }, [level, status]);

  /** The user says it is fine: clear the alarm and keep listening. */
  const dismissScam = useCallback(() => {
    stopSpeaking();
    smoothingRef.current = dismiss();
    setSmoothing(smoothingRef.current);
    setDismissed(true);
    spoke.current = false;
  }, []);

  /** Alert the saved family contact through ntfy, then show the report screen. */
  const sendAlert = useCallback(async () => {
    const settings = loadSettings();
    stopSpeaking();
    if (!settings.ntfyTopic) {
      setAlertMessage("");
      setAlertedAt(clock());
      teardown();
      setStatus("alerted");
      return;
    }
    setBusyAlert(true);
    try {
      const summary = latest?.reasonPlain || "Kavach detected scam signs on a live call.";
      const res = await fetch("/api/alert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic: settings.ntfyTopic, userLabel: settings.userLabel, userPhone: settings.userPhone, summary }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setAlertMessage(res.ok ? "" : (body.error ?? "The alert could not be sent. Please call them directly."));
    } catch {
      setAlertMessage("The alert could not be sent. Please call them directly.");
    } finally {
      setBusyAlert(false);
      setAlertedAt(clock());
      teardown();
      setStatus("alerted");
    }
  }, [latest, teardown]);

  const report = buildReport(timeline, {
    platform: "Shared screen or tab",
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  });

  return { status, error, level, latched: smoothing.latched, dismissed, latest, lines, timeline, levels, seconds, alertMessage, alertedAt, busyAlert, report, voice, voiceUnavailable, start, stop, dismissScam, sendAlert };
}
