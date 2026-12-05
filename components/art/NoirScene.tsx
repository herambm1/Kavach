/**
 * Night-time detective scene behind the hero: tall skyline, lit windows, rain, a street lamp with a flat
 * cone of light, and a trench-coat detective standing in it with a rim-lit outline. Flat colour shapes only
 * (no gradients or glow). Decorative.
 */
const H = 380;
const GROUND = 366;

// [x, width, height, far?]. Heights are tall so the skyline fills the hero, not just its floor.
const FAR: [number, number, number][] = [
  [0, 120, 250], [100, 90, 300], [180, 130, 210], [300, 100, 320], [390, 140, 255], [520, 90, 300],
  [600, 150, 230], [740, 110, 330], [840, 130, 270], [960, 100, 310], [1050, 150, 240], [1190, 110, 325], [1290, 150, 260],
];
// Near buildings keep clear of the lamp and detective so he reads against the lighter far skyline.
const NEAR: [number, number, number][] = [[700, 130, 190], [930, 170, 160], [1160, 140, 200], [1330, 110, 170]];

function windows() {
  const out: { x: number; y: number; kind: number }[] = [];
  FAR.forEach(([x, w, h], bi) => {
    for (let r = 0; r < Math.floor((h - 30) / 24); r++) {
      for (let c = 0; c < Math.floor((w - 16) / 22); c++) {
        const seed = (bi * 31 + r * 17 + c * 7) % 11;
        if (seed < 3) out.push({ x: x + 10 + c * 22, y: GROUND - h + 16 + r * 24, kind: seed });
      }
    }
  });
  return out;
}

const RAIN = Array.from({ length: 90 }, (_, i) => ({ x: (i * 97) % 1480, y: (i * 61) % H }));

export function NoirScene() {
  return (
    <svg
      viewBox={`0 0 1440 ${H}`}
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
      style={{ height: H }}
      aria-hidden="true"
    >
      <circle cx="455" cy="40" r="24" fill="var(--caution-bg)" opacity="0.92" />

      {FAR.map(([x, w, h]) => (
        <rect key={`f${x}`} x={x} y={GROUND - h} width={w} height={h} fill="var(--noir-3)" />
      ))}
      {windows().map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width="9" height="13" fill="var(--caution-bg)" opacity="0.7" className={w.kind === 0 ? "win win-a" : w.kind === 1 ? "win win-b" : ""} />
      ))}
      {NEAR.map(([x, w, h]) => (
        <rect key={`n${x}`} x={x} y={GROUND - h} width={w} height={h} fill="var(--noir-2)" />
      ))}

      {/* street */}
      <rect x="0" y={GROUND - 12} width="1440" height="60" fill="var(--noir-1)" />
      <rect x="0" y={GROUND - 12} width="1440" height="2" fill="var(--noir-3)" />

      {/* lamp: post, arm, head, and a flat cone of light onto the pavement */}
      <g className="lamp">
        <path d="M143 190 L171 190 L340 366 L-30 366 Z" fill="var(--caution-bg)" opacity="0.1" />
        <ellipse cx="160" cy={GROUND - 2} rx="170" ry="9" fill="var(--caution-bg)" opacity="0.16" />
      </g>
      <rect x="106" y="150" width="7" height={GROUND - 156} fill="var(--noir-1)" stroke="var(--caution-bg)" strokeOpacity="0.4" strokeWidth="1" />
      <path d="M110 152 q28 0 36 18" stroke="var(--noir-1)" strokeWidth="6" fill="none" />
      <rect x="132" y="168" width="40" height="12" rx="2" fill="var(--noir-1)" />
      <g className="lamp"><rect x="136" y="178" width="32" height="9" fill="var(--caution-bg)" /></g>

      {/* detective, drawn large, with a thin warm outline where the lamp catches him */}
      <g transform="translate(205 -4) scale(1.72)" fill="var(--noir-1)" stroke="var(--caution-bg)" strokeOpacity="0.7" strokeWidth="0.9" strokeLinejoin="round">
        <ellipse cx="46" cy="108" rx="30" ry="6" />
        <path d="M30 108 q0 -26 16 -26 q16 0 16 26 z" />
        <path d="M34 112 h24 v14 h-24 z" />
        <path d="M14 134 q32 -16 64 0 l12 104 h-88 z" />
        <path d="M30 126 l16 22 l16 -22 z" fill="var(--noir-3)" />
        <path d="M46 148 v90" stroke="var(--caution-bg)" strokeOpacity="0.35" fill="none" />
        <path d="M78 150 l32 -28" strokeWidth="8" strokeLinecap="round" stroke="var(--noir-1)" />
        <circle cx="120" cy="112" r="13" fill="none" stroke="var(--noir-1)" strokeWidth="4" />
        <g className="lamp"><circle cx="120" cy="112" r="9" fill="var(--caution-bg)" fillOpacity="0.45" stroke="none" /></g>
        <rect x="24" y="236" width="18" height="6" />
        <rect x="50" y="236" width="18" height="6" />
      </g>

      {/* rain: lines tile every H px so the loop is seamless */}
      <g className="rain" stroke="var(--paper)" strokeWidth="1" opacity="0.22">
        {RAIN.flatMap((r, i) => [
          <line key={`a${i}`} x1={r.x} y1={r.y} x2={r.x - 4} y2={r.y + 14} />,
          <line key={`b${i}`} x1={r.x} y1={r.y - H} x2={r.x - 4} y2={r.y - H + 14} />,
        ])}
      </g>
    </svg>
  );
}
