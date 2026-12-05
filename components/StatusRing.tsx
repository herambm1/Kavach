import type { Level } from "@/lib/types";

const COLOR: Record<Level, string> = { listening: "var(--trust)", warning: "var(--caution)", scam: "var(--signal)" };

/** Thick single-stroke ring with a mono timer inside. Breathes while listening. */
export function StatusRing({ level, seconds }: { level: Level; seconds: number }) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return (
    <div className="relative h-[200px] w-[200px] shrink-0" role="img" aria-label={`Guarding for ${mm} minutes ${ss} seconds`}>
      <svg viewBox="0 0 100 100" className={`h-full w-full ${level === "listening" ? "breathe" : ""}`} aria-hidden>
        <circle cx="50" cy="50" r="44" fill="none" stroke={COLOR[level]} strokeWidth="6" />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-mono text-[32px] font-medium">
        {mm}:{ss}
      </span>
    </div>
  );
}
