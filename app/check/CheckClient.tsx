"use client";

import { useCallback, useRef, useState } from "react";
import { AnnotatedTranscript, type TranscriptLine } from "@/components/AnnotatedTranscript";
import { Button } from "@/components/Button";
import { CaseHeader } from "@/components/CaseHeader";
import { ChunkStrip, type ChunkCell } from "@/components/ChunkStrip";
import { buildLedger, SignalLedger } from "@/components/SignalLedger";
import { useSettings } from "@/hooks/useSettings";
import { shouldRunVoiceCheck } from "@/lib/throttle";
import { headlineFor, maxLevel, voiceAdvice } from "@/lib/advice";
import type { SignalName, VoiceReport } from "@/lib/types";
import { VerdictStamp } from "@/components/VerdictStamp";
import { decodeFileToChunks } from "@/lib/audio/decodeFile";
import { loadSettings } from "@/lib/storage";
import { analyzePcm, buildContext } from "@/lib/client/analyze";
import { applyChunk, initialSmoothing } from "@/lib/smoothing";
import type { AnalyzeResponse, Level, Tactic } from "@/lib/types";
import { isSilent } from "@/lib/wav";
import { SAMPLES } from "./samples";

type Phase = "idle" | "decoding" | "running" | "done" | "error";

const timeLabel = (index: number) => `${String(Math.floor((index * 10) / 60)).padStart(2, "0")}:${String((index * 10) % 60).padStart(2, "0")}`;

/** Upload or sample check: runs each 10 s chunk through the real /api/analyze pipeline. */
export function CheckClient() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [source, setSource] = useState("");
  const [cells, setCells] = useState<ChunkCell[]>([]);
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [latest, setLatest] = useState<AnalyzeResponse | null>(null);
  /** Highest level reached while checking, with the signals and reason from that moment. */
  const [peak, setPeak] = useState<{ level: Level; fired: SignalName[]; reason: string }>({ level: "listening", fired: [], reason: "" });
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const runId = useRef(0);
  const settings = useSettings();
  const [voice, setVoice] = useState<VoiceReport | null>(null);
  const [voiceUnavailable, setVoiceUnavailable] = useState(false);

  const run = useCallback(async (label: string, load: () => Promise<ArrayBuffer>) => {
    const id = ++runId.current;
    setSource(label);
    setPhase("decoding");
    setMessage("");
    setCells([]);
    setLines([]);
    setLatest(null);
    setPeak({ level: "listening", fired: [], reason: "" });
    setVoice(null);
    setVoiceUnavailable(false);
    try {
      const chunks = await decodeFileToChunks(await load());
      if (id !== runId.current) return;
      if (chunks.length === 0) throw new Error("That file has no audio.");
      let cellState: ChunkCell[] = chunks.map(() => ({ status: "pending" }));
      setCells(cellState);
      setPhase("running");

      let smoothing = initialSmoothing;
      const transcripts: string[] = [];
      const speakerId = loadSettings().enrolled[0]?.speakerId;
      let lastScore = 0;
      let voiceOff = false;
      for (let i = 0; i < chunks.length; i++) {
        if (id !== runId.current) return;
        if (isSilent(chunks[i])) {
          cellState = cellState.map((c, j) => (j === i ? { status: "silent" } : c));
          setCells(cellState);
          continue;
        }
        try {
          const runVoiceCheck = !voiceOff && i > 0 && shouldRunVoiceCheck(i, lastScore);
          const result = await analyzePcm(chunks[i], { context: buildContext(transcripts), previous: i > 0 ? chunks[i - 1] : null, runVoiceCheck, speakerId });
          if (id !== runId.current) return;
          transcripts.push(result.transcript);
          lastScore = result.signals.language ?? 0;
          if (result.unavailable.includes("ai_voice")) {
            voiceOff = true;
            setVoiceUnavailable(true);
          }
          if (result.voice.status === "ok") setVoice(result.voice);
          smoothing = applyChunk(smoothing, result.level, result.firedSignals.length);
          const shown: Level = smoothing.level;
          cellState = cellState.map((c, j) => (j === i ? { status: "done", level: shown } : c));
          setCells(cellState);
          setLatest(result);
          setPeak((p) => (maxLevel(p.level, shown) !== p.level ? { level: shown, fired: result.firedSignals, reason: result.reasonPlain } : p));
          if (result.transcript) {
            const line: TranscriptLine = { time: timeLabel(i), text: result.transcript, notes: result.tactics as Tactic[] };
            setLines((prev) => [...prev, line]);
          }
        } catch {
          cellState = cellState.map((c, j) => (j === i ? { status: "error" } : c));
          setCells(cellState);
        }
      }
      setPhase("done");
    } catch (error) {
      if (id !== runId.current) return;
      setMessage(error instanceof Error ? error.message : "That file could not be read.");
      setPhase("error");
    }
  }, []);

  const runFile = (file: File) => {
    if (file.size > 40_000_000) {
      setMessage("That file is too large. Please choose a recording under 40 MB.");
      setPhase("error");
      return;
    }
    void run(file.name, () => file.arrayBuffer());
  };

  const runSample = (id: string, title: string) =>
    void run(`Sample recording: ${title}`, async () => {
      const res = await fetch(`/samples/${id}.wav`);
      if (!res.ok) throw new Error("The sample could not be loaded.");
      return res.arrayBuffer();
    });

  const busy = phase === "decoding" || phase === "running";
  const analysed = cells.filter((c) => c.status === "done").length;
  const now = new Date();
  const date = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  return (
    <>
      <CaseHeader parts={["CHECK A RECORDING", "REAL PIPELINE", date]} />
      <h1 className="mt-6 font-display text-[48px] font-semibold leading-[52px]">Check a recording</h1>
      <p className="mt-4 max-w-[64ch] text-ink-2">
        Kavach listens to the recording in 10 second parts, the same way it listens to a live call.
      </p>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) runFile(file);
        }}
        className={`mt-8 flex min-h-[160px] cursor-pointer flex-col items-start justify-center gap-2 border-2 border-dashed px-6 py-8 ${
          dragging ? "border-trust bg-paper-2" : "border-ink-2"
        }`}
      >
        <span className="font-display text-[28px] font-semibold leading-[34px]">Drop a call recording or voice note, or choose a file</span>
        <span className="text-[15px] leading-[22px] text-ink-2">Audio or video, up to 3 minutes are checked.</span>
        <input
          type="file"
          accept="audio/*,video/*"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) runFile(file);
            e.target.value = "";
          }}
        />
      </label>

      <section className="mt-12" aria-labelledby="samples-h">
        <h2 id="samples-h" className="label-mono border-t border-ink pt-3 text-ink-2">Or hear a sample</h2>
        <ul className="mt-2">
          {SAMPLES.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-rule py-4">
              <div>
                <p className="font-display text-[22px] font-semibold leading-7">{s.title}</p>
                <p className="text-[15px] leading-[22px] text-ink-2">{s.detail}</p>
              </div>
              <div className="flex items-center gap-6">
                <span className="label-mono text-ink-2">0:{s.seconds}</span>
                <Button variant="secondary" disabled={busy} onClick={() => runSample(s.id, s.title)}>
                  Run →
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <p className="label-mono mt-3 text-ink-2">Samples use AI-generated voices, except the control, which is a real human voice.</p>
      </section>

      {phase === "error" && (
        <p role="alert" className="mt-10 border-l-4 border-signal bg-paper-2 px-4 py-3">
          {message}
        </p>
      )}

      {cells.length > 0 && (
        <section className="mt-14" aria-live="polite">
          <CaseHeader parts={[source.toUpperCase(), `${cells.length * 10} SEC`, date]} />
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="label-mono text-ink-2">
                {busy ? `CHECKING PART ${Math.min(analysed + 1, cells.length)} OF ${cells.length}` : "FINISHED"}
              </p>
              <h2 className="mt-1 font-display text-[32px] font-semibold leading-[38px]">
                {phase === "decoding"
                  ? "Reading the file"
                  : peak.level === "scam"
                    ? "Hang up. This is a scam."
                    : peak.level === "warning"
                      ? headlineFor("warning", peak.fired)
                      : phase === "done"
                        ? "No scam signs found yet."
                        : "Listening for scam signs"}
              </h2>
              {(peak.level !== "listening" ? peak.reason : latest?.reasonPlain) && (
                <p className="mt-2 max-w-[64ch] text-ink-2">
                  {[peak.level !== "listening" && peak.fired.includes("scam_script") ? peak.reason : "", voiceAdvice(voice, settings.enrolled[0]?.label), peak.level === "listening" ? latest?.reasonPlain : ""].filter(Boolean).join(" ")}
                </p>
              )}
            </div>
            {phase !== "decoding" && <VerdictStamp level={peak.level} />}
          </div>

          <div className="mt-6">
            <ChunkStrip cells={cells} />
          </div>

          {latest && (latest.claimedIdentity || latest.demand) && (
            <dl className="mt-6 grid gap-x-8 gap-y-2 border-y border-rule py-4 sm:grid-cols-2">
              {latest.claimedIdentity && (
                <div>
                  <dt className="label-mono text-ink-2">Claims to be</dt>
                  <dd>{latest.claimedIdentity}</dd>
                </div>
              )}
              {latest.demand && (
                <div>
                  <dt className="label-mono text-ink-2">Asks for</dt>
                  <dd>{latest.demand}</dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2">
            <div>
              <h3 className="label-mono mb-2 text-ink-2">What was said</h3>
              {lines.length > 0 ? <AnnotatedTranscript lines={lines} /> : <p className="text-ink-2">Words appear here as each part is checked.</p>}
            </div>
            <div>
              <h3 className="label-mono mb-2 text-ink-2">What each check found</h3>
              <SignalLedger
                rows={buildLedger({ signals: latest?.signals ?? null, voice, voiceUnavailable, videoUnavailable: true, enrolled: settings.enrolled.length > 0 })}
              />
              <p className="mt-4 text-[15px] leading-[22px] text-ink-2">
                Kavach never says a call is safe. If anything feels wrong, hang up and call back on a saved number. Helpline 1930.
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
