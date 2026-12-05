/** Thin vertical bars like a field recorder. `history` holds recent levels (0..1), newest last. */
export function LevelMeter({ history }: { history: number[] }) {
  return (
    <div className="flex h-10 items-end gap-[3px]" aria-hidden>
      {history.map((v, i) => (
        <span key={i} className="w-[3px] bg-ink" style={{ height: `${Math.max(6, Math.round(v * 100))}%` }} />
      ))}
    </div>
  );
}
