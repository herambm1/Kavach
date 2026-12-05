/**
 * Night-time detective scene behind the hero: skyline, a lit-window grid, rain, a street lamp and
 * a trench-coat silhouette. Flat colour shapes only (no gradients or glow). Decorative.
 */

// Deterministic layout so server and client render identically.
const BUILDINGS: { x: number; w: number; h: number; far?: boolean }[] = [
  { x: 0, w: 120, h: 150, far: true }, { x: 100, w: 90, h: 190, far: true }, { x: 180, w: 130, h: 130, far: true },
  { x: 300, w: 100, h: 210, far: true }, { x: 390, w: 140, h: 160, far: true }, { x: 520, w: 90, h: 200, far: true },
  { x: 600, w: 150, h: 140, far: true }, { x: 740, w: 110, h: 220, far: true }, { x: 840, w: 130, h: 170, far: true },
  { x: 960, w: 100, h: 205, far: true }, { x: 1050, w: 150, h: 150, far: true }, { x: 1190, w: 110, h: 215, far: true },
  { x: 1290, w: 150, h: 160, far: true },
  { x: 40, w: 150, h: 120 }, { x: 250, w: 120, h: 150 }, { x: 470, w: 160, h: 110 },
  { x: 700, w: 130, h: 140 }, { x: 930, w: 170, h: 115 }, { x: 1160, w: 140, h: 145 }, { x: 1330, w: 110, h: 125 },
];

const GROUND = 250;

function windows() {
  const out: { x: number; y: number; flicker: number }[] = [];
  BUILDINGS.filter((b) => b.far).forEach((b, bi) => {
    for (let r = 0; r < Math.floor((b.h - 30) / 22); r++) {
      for (let c = 0; c < Math.floor((b.w - 16) / 20); c++) {
        // sparse, repeatable pattern of lit windows
        const seed = (bi * 31 + r * 17 + c * 7) % 11;
        if (seed < 3) out.push({ x: b.x + 10 + c * 20, y: GROUND - b.h + 14 + r * 22, flicker: seed });
      }
    }
  });
  return out;
}

const RAIN = Array.from({ length: 70 }, (_, i) => ({ x: (i * 97) % 1480, y: (i * 53) % 260 }));

export function NoirScene() {
  return (
    <svg
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] w-full"
      aria-hidden="true"
    >
      {/* moon: one flat disc */}
      <circle cx="455" cy="40" r="22" fill="var(--caution-bg)" opacity="0.9" />

      {BUILDINGS.filter((b) => b.far).map((b) => (
        <rect key={`f${b.x}`} x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill="var(--noir-3)" />
      ))}
      {windows().map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width="9" height="12" fill="var(--caution-bg)" className={w.flicker === 0 ? "win win-a" : w.flicker === 1 ? "win win-b" : ""} opacity="0.85" />
      ))}
      {BUILDINGS.filter((b) => !b.far).map((b) => (
        <rect key={`n${b.x}`} x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill="var(--noir-2)" />
      ))}

      {/* street */}
      <rect x="0" y={GROUND - 12} width="1440" height="40" fill="var(--noir-1)" />
      <rect x="0" y={GROUND - 12} width="1440" height="2" fill="var(--noir-3)" />

      {/* lamp post with a flat pool of light */}
      <g>
        <ellipse cx="205" cy={GROUND - 4} rx="95" ry="9" fill="var(--caution-bg)" opacity="0.13" className="lamp" />
        <rect x="200" y="86" width="6" height={GROUND - 98} fill="var(--noir-1)" />
        <path d="M203 86 q-26 0 -34 16" stroke="var(--noir-1)" strokeWidth="5" fill="none" />
        <rect x="150" y="98" width="30" height="10" rx="2" fill="var(--noir-1)" />
        <rect x="153" y="106" width="24" height="7" fill="var(--caution-bg)" className="lamp" />
      </g>

      {/* detective: fedora, raised collar, trench coat, one hand holding a magnifier */}
      <g fill="var(--noir-1)" transform="translate(262 0)">
        <ellipse cx="46" cy="108" rx="30" ry="6" />
        <path d="M30 108 q0 -26 16 -26 q16 0 16 26 z" />
        <rect x="31" y="104" width="30" height="4" fill="var(--noir-2)" />
        <path d="M34 112 h24 v14 h-24 z" />
        <path d="M16 134 q30 -14 60 0 l10 100 h-80 z" />
        <path d="M30 126 l16 20 l16 -20 z" fill="var(--noir-2)" />
        <path d="M78 150 l30 -26" stroke="var(--noir-1)" strokeWidth="8" strokeLinecap="round" />
        <circle cx="116" cy="116" r="12" fill="none" stroke="var(--noir-1)" strokeWidth="4" />
        <circle cx="116" cy="116" r="8" fill="var(--caution-bg)" opacity="0.35" className="lamp" />
        <rect x="26" y="232" width="14" height="6" />
        <rect x="52" y="232" width="14" height="6" />
      </g>

      {/* rain: lines tile every 260px so the loop is seamless */}
      <g className="rain" stroke="var(--paper)" strokeWidth="1" opacity="0.22">
        {RAIN.flatMap((r, i) => [
          <line key={`a${i}`} x1={r.x} y1={r.y} x2={r.x - 4} y2={r.y + 14} />,
          <line key={`b${i}`} x1={r.x} y1={r.y - 260} x2={r.x - 4} y2={r.y - 246} />,
        ])}
      </g>
    </svg>
  );
}
