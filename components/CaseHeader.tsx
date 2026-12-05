/** Mono metadata row for result and report views. */
export function CaseHeader({ parts }: { parts: string[] }) {
  return <p className="label-mono border-b border-rule pb-2 text-ink-2">{parts.join(" · ")}</p>;
}
