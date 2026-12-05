import type { Signals, VoiceReport } from "@/lib/types";

export type RowStatus = "CHECKED" | "WAITING" | "NOT SET UP" | "UNAVAILABLE";

export interface LedgerRow {
  name: string;
  status: RowStatus;
  reading: string;
  /** 0..1 weight for the thin bar; omit when there is no reading. */
  weight?: number;
}

export interface LedgerInput {
  signals: Signals | null;
  /** Latest voice report with a reading (kept across chunks that had none). */
  voice: VoiceReport | null;
  voiceUnavailable: boolean;
  videoUnavailable: boolean;
  /** True when a family voice has been enrolled. */
  enrolled: boolean;
}

const strength = (n: number) => (n >= 0.75 ? "Strong signs" : n >= 0.5 ? "Some signs" : "No signs");

/** Build the four ledger rows from what has been read so far. */
export function buildLedger({ signals, voice, voiceUnavailable, videoUnavailable, enrolled }: LedgerInput): LedgerRow[] {
  const language = signals?.language;
  const aiFace = signals?.aiFace;
  const aiScore = voice?.status === "ok" ? voice.aiVoiceScore : undefined;
  const decision = voice?.status === "ok" ? voice.speakerDecision : undefined;

  const voiceRow: LedgerRow = voiceUnavailable
    ? { name: "Fake AI voice", status: "UNAVAILABLE", reading: "Not checked" }
    : aiScore === undefined
      ? { name: "Fake AI voice", status: "WAITING", reading: "Needs about 20 seconds of speech" }
      : { name: "Fake AI voice", status: "CHECKED", reading: aiScore >= 0.6 ? "May be an AI voice" : "No signs", weight: aiScore };

  const familyRow: LedgerRow = !enrolled
    ? { name: "Family voice", status: "NOT SET UP", reading: "Add a family voice in Family setup" }
    : voiceUnavailable
      ? { name: "Family voice", status: "UNAVAILABLE", reading: "Not checked" }
      : decision === undefined
        ? { name: "Family voice", status: "WAITING", reading: "Needs about 20 seconds of speech" }
        : decision === "no_match"
          ? { name: "Family voice", status: "CHECKED", reading: "Does not match the saved voice", weight: 1 }
          : { name: "Family voice", status: "CHECKED", reading: "Matches the saved voice" };

  return [
    {
      name: "Scam script",
      status: language === undefined ? "WAITING" : "CHECKED",
      reading: language === undefined ? "Waiting for words" : strength(language),
      weight: language,
    },
    voiceRow,
    videoUnavailable
      ? { name: "Suspicious video", status: "UNAVAILABLE", reading: "No picture shared" }
      : { name: "Suspicious video", status: aiFace === undefined ? "WAITING" : "CHECKED", reading: aiFace === undefined ? "No picture yet" : strength(aiFace), weight: aiFace },
    familyRow,
  ];
}

/** Ruled table of the independent checks. Deliberately not a grid of cards. */
export function SignalLedger({ rows, compact = false }: { rows: LedgerRow[]; compact?: boolean }) {
  return (
    <table className="w-full table-fixed border-collapse text-left sm:table-auto">
      <caption className="sr-only">What each check found</caption>
      <thead>
        <tr className="label-mono border-b border-ink text-ink-2">
          <th scope="col" className="w-[30%] py-2 pr-2 font-medium sm:w-auto sm:pr-4">Check</th>
          <th scope="col" className="w-[32%] py-2 pr-2 font-medium sm:w-auto sm:pr-4">Status</th>
          <th scope="col" className="py-2 pr-4 font-medium">Reading</th>
          <th scope="col" className="hidden w-32 py-2 font-medium sm:table-cell">Weight</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="border-b border-rule align-top">
            <th scope="row" className={`pr-2 font-medium sm:pr-4 ${compact ? "py-2 text-[17px]" : "py-3"}`}>{r.name}</th>
            <td className="label-mono break-words py-3 pr-2 text-ink-2 sm:pr-4">{r.status}</td>
            <td className={`break-words pr-2 text-ink-2 sm:pr-4 ${compact ? "py-2 text-[15px] leading-[22px]" : "py-3"}`}>{r.reading}</td>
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
