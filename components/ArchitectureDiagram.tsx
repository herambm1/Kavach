/** Hand-built architecture diagram: ink strokes, hairline boxes, mono labels. Reads top to bottom. */
const MONO = { fontFamily: "var(--font-plex-mono), monospace", letterSpacing: "0.08em" } as const;

function Box({ x, y, w, label, sub }: { x: number; y: number; w: number; label: string; sub?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={sub ? 56 : 44} fill="var(--paper)" stroke="var(--ink)" strokeWidth="1" />
      <text x={x + w / 2} y={y + (sub ? 24 : 27)} textAnchor="middle" fontSize="13" fill="var(--ink)" style={MONO}>
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + 43} textAnchor="middle" fontSize="11" fill="var(--ink-2)" style={MONO}>
          {sub}
        </text>
      )}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke="var(--ink)" strokeWidth="1" fill="none" markerEnd="url(#arrowhead)" />;
}

export function ArchitectureDiagram() {
  return (
    <svg viewBox="0 0 640 560" role="img" aria-labelledby="arch-title arch-desc" className="h-auto w-full max-w-[640px] border border-rule bg-paper">
      <title id="arch-title">How Kavach reaches a verdict</title>
      <desc id="arch-desc">
        A call tab is cut into 10 second chunks. Gemini, Detectif Aletheia and Detectif Eidos read each chunk in parallel. Their results
        are fused into one verdict, which triggers a spoken warning, a family alarm and the 1930 and report screen.
      </desc>
      <defs>
        <marker id="arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--ink)" />
        </marker>
      </defs>

      <Box x={220} y={16} w={200} label="CALL TAB" sub="screen or tab with audio" />
      <Arrow x1={320} y1={72} x2={320} y2={96} />
      <Box x={220} y={96} w={200} label="10 S CHUNKS" sub="16 kHz mono WAV" />

      <path d="M320 152 L320 168 M100 168 L540 168 M100 168 L100 196 M320 168 L320 196 M540 168 L540 196" stroke="var(--ink)" strokeWidth="1" fill="none" />
      <Arrow x1={100} y1={190} x2={100} y2={198} />
      <Arrow x1={320} y1={190} x2={320} y2={198} />
      <Arrow x1={540} y1={190} x2={540} y2={198} />
      <Box x={20} y={198} w={160} label="GEMINI" sub="words, tactics, frame" />
      <Box x={240} y={198} w={160} label="ALETHEIA" sub="AI voice, 20 s window" />
      <Box x={460} y={198} w={160} label="EIDOS" sub="family voice match" />

      <path d="M100 254 L100 290 L320 290 M320 254 L320 290 M540 254 L540 290 L320 290" stroke="var(--ink)" strokeWidth="1" fill="none" />
      <Arrow x1={320} y1={290} x2={320} y2={312} />
      <Box x={220} y={312} w={200} label="FUSION" sub="two signals must agree" />
      <Arrow x1={320} y1={368} x2={320} y2={392} />
      <Box x={220} y={392} w={200} label="VERDICT" sub="2 chunks in a row" />

      <path d="M320 448 L320 468 M100 468 L540 468 M100 468 L100 488 M320 468 L320 488 M540 468 L540 488" stroke="var(--ink)" strokeWidth="1" fill="none" />
      <Arrow x1={100} y1={482} x2={100} y2={490} />
      <Arrow x1={320} y1={482} x2={320} y2={490} />
      <Arrow x1={540} y1={482} x2={540} y2={490} />
      <Box x={20} y={490} w={160} label="SPOKEN WARNING" />
      <Box x={240} y={490} w={160} label="FAMILY ALARM" />
      <Box x={460} y={490} w={160} label="1930 + REPORT" />
    </svg>
  );
}
