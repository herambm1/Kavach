import { Fingerprint } from "./Fingerprint";

/**
 * Magnifying glass over a fingerprint, with one red "match point" circled and labelled like a lab exhibit.
 * Pure ink line art. Decorative.
 */
export function Magnifier({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg viewBox="0 0 420 420" className="h-full w-full text-ink" fill="none">
        <defs>
          <clipPath id="lens">
            <circle cx="170" cy="170" r="116" />
          </clipPath>
        </defs>
        {/* lens contents: the print, drawn larger than the glass */}
        <g clipPath="url(#lens)">
          <rect x="54" y="54" width="232" height="232" fill="var(--sheet)" />
        </g>
        {/* handle */}
        <g transform="rotate(42 170 170)">
          <rect x="160" y="290" width="20" height="108" rx="4" fill="var(--ink)" />
          <rect x="154" y="282" width="32" height="14" rx="3" fill="var(--ink)" />
        </g>
        {/* rims */}
        <circle cx="170" cy="170" r="122" stroke="var(--ink)" strokeWidth="7" />
        <circle cx="170" cy="170" r="114" stroke="var(--ink)" strokeWidth="1" />
        {/* glass glint: two short strokes, not a gradient */}
        <path d="M92 118 C100 98 118 84 138 78" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
        {/* match point */}
        <circle className="match-ring" cx="198" cy="150" r="22" pathLength="1" stroke="var(--signal)" strokeWidth="2.5" />
        <path d="M216 134 L300 82 L388 82" stroke="var(--signal)" strokeWidth="1.5" />
        <text x="302" y="74" fontSize="11" fill="var(--signal)" style={{ fontFamily: "var(--font-plex-mono), monospace", letterSpacing: "0.08em" }}>
          MATCH POINT 07
        </text>
      </svg>
      {/* the print sits inside the lens; positioned over the SVG so it can reuse the Fingerprint component */}
      <div className="absolute text-ink" style={{ left: "13.5%", top: "11%", width: "56%", height: "62%", clipPath: "circle(48% at 50% 50%)" }}>
        <Fingerprint className="h-full w-full" />
      </div>
    </div>
  );
}
