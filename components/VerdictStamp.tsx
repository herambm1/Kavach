import type { Level } from "@/lib/types";

const STAMP: Record<Level, { word: string; color: string }> = {
  listening: { word: "NO SIGNS YET", color: "text-trust border-trust" },
  warning: { word: "CAUTION", color: "text-caution border-caution" },
  scam: { word: "SCAM", color: "text-signal border-signal" },
};

/** The verdict set like a rubber stamp. The only playful element in the design. */
export function VerdictStamp({ level, size = "lg", slam }: { level: Level; size?: "md" | "lg"; /** undefined: static. false: hidden. true: slams in. */ slam?: boolean }) {
  const s = STAMP[level];
  const sizing = size === "lg" ? "px-5 py-2 text-5xl" : "px-3 py-1 text-2xl";
  return (
    <span
      role="status"
      className={`${slam === undefined ? "" : slam ? "stamp-slam " : "stamp-hidden "}inline-block -rotate-2 border-2 font-display font-semibold uppercase leading-none tracking-wide ${sizing} ${s.color}`}
    >
      {s.word}
    </span>
  );
}
