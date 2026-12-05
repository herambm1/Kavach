import { TACTIC_COPY } from "@/lib/copy";
import type { Tactic } from "@/lib/types";

export interface TranscriptLine {
  time: string;
  /** Mono speaker label, optional. */
  speaker?: string;
  text: string;
  /** Exact phrases inside `text` to underline, each tied to a tactic. */
  marks?: { phrase: string; tactic: Tactic }[];
  /** Tactics found in this line, shown as margin notes. Derived from marks when omitted. */
  notes?: Tactic[];
}

function renderText(line: TranscriptLine) {
  if (!line.marks?.length) return line.text;
  let rest = line.text;
  const out: React.ReactNode[] = [];
  line.marks.forEach((m, i) => {
    const at = rest.indexOf(m.phrase);
    if (at < 0) return;
    if (at > 0) out.push(rest.slice(0, at));
    out.push(
      <mark key={i} data-tactic={m.tactic}>
        {m.phrase}
      </mark>,
    );
    rest = rest.slice(at + m.phrase.length);
  });
  out.push(rest);
  return out;
}

/**
 * Call transcript set in type, with manipulative phrases underlined and a margin note per line.
 * On narrow screens the notes drop beneath the line.
 */
export function AnnotatedTranscript({ lines, large = false, shown }: { lines: TranscriptLine[]; large?: boolean; shown?: number }) {
  return (
    <ol className="divide-y divide-rule border-y border-rule">
      {lines.map((line, i) => {
        const notes = line.notes ?? [...new Set(line.marks?.map((m) => m.tactic) ?? [])];
        return (
          <li key={i} data-shown={shown === undefined ? undefined : i < shown} className={`${shown === undefined ? "" : "reveal-line "}grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-2 py-4 md:grid-cols-[minmax(0,1fr)_220px]`}>
            <div>
              <p className="label-mono text-ink-2">
                {line.time}
                {line.speaker ? ` · ${line.speaker}` : ""}
              </p>
              <p className={`mt-1 break-words font-display ${large ? "text-[28px] leading-[38px]" : "text-[22px] leading-[32px]"}`}>
                {renderText(line)}
              </p>
            </div>
            <ul className="space-y-1 md:pt-5">
              {notes.map((t) => (
                <li key={t} className="text-[15px] leading-[22px]">
                  <span className="label-mono text-signal">{TACTIC_COPY[t].label}</span>
                  <br />
                  <span className="text-ink-2">{TACTIC_COPY[t].sentence}</span>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
