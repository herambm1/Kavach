import type { Level } from "@/lib/types";

const STAMP: Record<Level, { lines: string[]; size: number; color: string; spoken: string }> = {
  listening: { lines: ["NO SIGNS", "YET"], size: 14, color: "text-trust", spoken: "No scam signs yet" },
  warning: { lines: ["CAUTION"], size: 17, color: "text-caution", spoken: "Caution" },
  scam: { lines: ["SCAM"], size: 29, color: "text-signal", spoken: "Scam" },
};

const OUTER = "KAVACH · KAVACH · KAVACH · KAVACH · ";
const INNER = "SPOT IT · STOP IT · SPOT IT · STOP IT · ";

/**
 * The verdict as a round rubber stamp: KAVACH set around the rim, a second ring of the tagline,
 * and the verdict word in the centre. Colour follows the level. The only playful element in the design.
 */
export function VerdictStamp({ level, size = "lg", slam }: { level: Level; size?: "md" | "lg"; /** undefined: static. false: hidden. true: slams in. */ slam?: boolean }) {
  const s = STAMP[level];
  const px = size === "lg" ? 176 : 104;
  const uid = `ring-${level}-${size}`;
  const motion = slam === undefined ? "" : slam ? "stamp-slam " : "stamp-hidden ";
  return (
    <span role="status" aria-label={`Verdict: ${s.spoken}`} className={`${motion}inline-block -rotate-6 ${s.color}`} style={{ width: px, height: px }}>
      <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" stroke="currentColor" aria-hidden="true">
        <defs>
          <path id={`${uid}-o`} d="M100 100 m-77 0 a77 77 0 1 1 154 0 a77 77 0 1 1 -154 0" />
          <path id={`${uid}-i`} d="M100 100 m-56 0 a56 56 0 1 1 112 0 a56 56 0 1 1 -112 0" />
        </defs>
        <circle cx="100" cy="100" r="97" strokeWidth="4" />
        <circle cx="100" cy="100" r="90" strokeWidth="1.2" />
        <text fill="currentColor" stroke="none" fontSize="17" fontWeight="500" style={{ fontFamily: "var(--font-plex-mono), monospace" }}>
          <textPath href={`#${uid}-o`} textLength="478" lengthAdjust="spacing" startOffset="0">{OUTER}</textPath>
        </text>
        <circle cx="100" cy="100" r="66" strokeWidth="1.2" />
        <text fill="currentColor" stroke="none" fontSize="10.5" style={{ fontFamily: "var(--font-plex-mono), monospace" }}>
          <textPath href={`#${uid}-i`} textLength="348" lengthAdjust="spacing" startOffset="0">{INNER}</textPath>
        </text>
        <circle cx="100" cy="100" r="45" strokeWidth="2.5" />
        {s.lines.map((line, i) => (
          <text
            key={line}
            x="100"
            y={100 + (i - (s.lines.length - 1) / 2) * (s.size + 2) + s.size * 0.34}
            textAnchor="middle"
            fill="currentColor"
            stroke="none"
            fontSize={s.size}
            fontWeight="600"
            style={{ fontFamily: "var(--font-newsreader), Georgia, serif", letterSpacing: "0.02em" }}
          >
            {line}
          </text>
        ))}
      </svg>
    </span>
  );
}
