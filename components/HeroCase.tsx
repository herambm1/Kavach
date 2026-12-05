"use client";

import { useEffect, useRef, useState } from "react";
import { AnnotatedTranscript, type TranscriptLine } from "./AnnotatedTranscript";
import { VerdictStamp } from "./VerdictStamp";

const STEP_MS = 1100;

/**
 * The signature hero: an example scam call typed into a case folder line by line. Each phrase
 * is underlined as it appears, then the SCAM stamp lands. Starts when scrolled into view, can be replayed.
 */
export function HeroCase({ lines }: { lines: TranscriptLine[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const id = setInterval(() => setShown((n) => (n >= lines.length + 1 ? n : n + 1)), STEP_MS);
    return () => clearInterval(id);
  }, [started, round, lines.length]);

  const stamped = shown > lines.length;

  return (
    <div ref={ref} className="text-ink">
      <div className="flex items-end justify-between gap-4">
        <p className="exhibit-tag label-mono min-w-0 -mb-px rounded-t-control border-b-0 bg-sheet px-3 py-2 text-ink">
          CASE 0142 · EXAMPLE CALL
        </p>
        <button
          onClick={() => {
            setShown(0);
            setRound((r) => r + 1);
          }}
          className="label-mono mb-2 text-paper/80 underline underline-offset-4 hover:text-paper"
        >
          Replay
        </button>
      </div>
      <div className="border border-ink bg-sheet p-4 sm:p-6">
        <p className="label-mono mb-3 text-ink-2">Annotated by Kavach · scripted example</p>
        <AnnotatedTranscript lines={lines} shown={shown} />
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="max-w-[28ch] text-[15px] leading-[22px] text-ink-2">
            Two checks agreed, twice in a row, so the verdict is a scam.
          </p>
          <VerdictStamp level="scam" slam={stamped} />
        </div>
      </div>
    </div>
  );
}
