import type { Signals } from "@/lib/types";

export type RowStatus = "CHECKED" | "NOT SET UP" | "UNAVAILABLE";

export interface LedgerRow {
  name: string;
  status: RowStatus;
  reading: string;
  /** 0..1 weight for the thin bar; omit when there is no reading. */
  weight?: number;
}

/** Build the four ledger rows from the latest signals and what could run. */
export function buildLedger(
  signals: Signals | null,
  opts: { video: RowStatus; voice: RowStatus; family: RowStatus },
): LedgerRow[] {
  const pct = (n: number) => (n >= 0.75 ? "Strong signs" : n >= 0.5 ? "Some signs" : "No signs");
  const language = signals?.language;
  const aiVoice = signals?.aiVoice;
  const aiFace = signals?.aiFace;
  return [
    {
      name: "Scam script",
      status: language === undefined ? "UNAVAILABLE" : "CHECKED",
      reading: language === undefined ? "Waiting for words" : pct(language),
      weight: language,
    },
    {
      name: "Fake AI voice",
      status: opts.voice,
      reading: opts.voice !== "CHECKED" ? "Not checked" : aiVoice === undefined ? "No clear reading" : aiVoice >= 0.6 ? "May be an AI voice" : "No signs",
      weight: aiVoice,
    },
    {
      name: "Suspicious video",
      status: opts.video,
      reading: opts.video !== "CHECKED" ? "Not checked" : aiFace === undefined ? "No picture yet" : pct(aiFace),
      weight: aiFace,
    },
    {
      name: "Family voice",
      status: opts.family,
      reading:
        opts.family === "NOT SET UP"
          ? "Add a family voice in Family setup"
          : opts.family === "UNAVAILABLE"
            ? "Not checked"
            : signals?.speakerMismatch
              ? "Does not match the saved voice"
              : "Matches the saved voice",
      weight: signals?.speakerMismatch ? 1 : undefined,
    },
  ];
}

/** Ruled table of the independent checks. Deliberately not a grid of cards. */
export function SignalLedger({ rows, compact = false }: { rows: LedgerRow[]; compact?: boolean }) {
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">What each check found</caption>
      <thead>
        <tr className="label-mono border-b border-ink text-ink-2">
          <th scope="col" className="py-2 pr-4 font-medium">Check</th>
          <th scope="col" className="py-2 pr-4 font-medium">Status</th>
          <th scope="col" className="py-2 pr-4 font-medium">Reading</th>
          <th scope="col" className="hidden w-32 py-2 font-medium sm:table-cell">Weight</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="border-b border-rule align-top">
            <th scope="row" className={`pr-4 font-medium ${compact ? "py-2 text-[17px]" : "py-3"}`}>{r.name}</th>
            <td className="label-mono py-3 pr-4 text-ink-2">{r.status}</td>
            <td className={`pr-4 text-ink-2 ${compact ? "py-2 text-[15px] leading-[22px]" : "py-3"}`}>{r.reading}</td>
            <td className="hidden py-4 sm:table-cell">
              <div className="h-1 w-full bg-rule" aria-hidden>
                <div className="h-1 bg-ink" style={{ width: `${Math.round((r.weight ?? 0) * 100)}%` }} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
