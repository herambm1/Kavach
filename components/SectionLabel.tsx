/** Mono section label over a full-width hairline, like a newspaper section break. */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="label-mono border-t border-ink pt-3 text-ink-2">{children}</div>;
}
