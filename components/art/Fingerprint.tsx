/** Hand-drawn style fingerprint: broken concentric ridges in ink strokes. Decorative, so hidden from assistive tech. */
export function Fingerprint({ className = "" }: { className?: string }) {
  const rings = Array.from({ length: 13 }, (_, i) => i + 1);
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
      {rings.map((i) => (
        <ellipse
          key={i}
          cx={100 + (i % 3) - 1}
          cy={118 - i * 0.8}
          rx={6 + i * 6.6}
          ry={9 + i * 8.2}
          strokeWidth={1.6}
          strokeDasharray={`${34 + ((i * 17) % 40)} ${5 + ((i * 7) % 9)} ${12 + ((i * 11) % 22)} ${6 + ((i * 5) % 8)}`}
          strokeDashoffset={i * 13}
          transform={`rotate(${(i % 5) * 2 - 4} 100 118)`}
        />
      ))}
      <path d="M100 128 C96 112 108 104 104 90" strokeWidth="1.6" />
    </svg>
  );
}
