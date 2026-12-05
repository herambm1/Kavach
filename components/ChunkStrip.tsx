import type { Level } from "@/lib/types";

export type ChunkCell = { status: "pending" | "silent" | "error" } | { status: "done"; level: Level };

const CELL_STYLE: Record<Level, string> = {
  listening: "bg-trust text-paper",
  warning: "bg-caution text-paper",
  scam: "bg-signal text-paper",
};

/** Ruled horizontal strip of 10-second cells, coloured by level. */
export function ChunkStrip({ cells }: { cells: ChunkCell[] }) {
  return (
    <ol className="flex flex-wrap border border-ink" aria-label="Call timeline in 10 second parts">
      {cells.map((c, i) => {
        const style = c.status === "done" ? CELL_STYLE[c.level] : "bg-paper-2 text-ink-2";
        const word = c.status === "done" ? c.level : c.status;
        const start = i * 10;
        return (
          <li key={i} className={`label-mono min-w-[72px] flex-1 border-r border-paper/40 px-2 py-2 last:border-r-0 ${style}`}>
            {String(Math.floor(start / 60)).padStart(2, "0")}:{String(start % 60).padStart(2, "0")}
            <br />
            <span className="opacity-90">{word}</span>
          </li>
        );
      })}
    </ol>
  );
}
