import { TACTIC_COPY } from "./copy";
import type { Level, Tactic } from "./types";

export interface TimelineEntry {
  /** Clock time such as "11:42". */
  clock: string;
  level: Level;
  tactics: Tactic[];
  quote: string;
  claimedIdentity: string | null;
  demand: string | null;
}

/** Build a plain-text report the user can paste into cybercrime.gov.in or give to the police. */
export function buildReport(entries: TimelineEntry[], opts: { platform: string; date: string }): string {
  const identity = [...new Set(entries.map((e) => e.claimedIdentity).filter(Boolean))].join("; ") || "Not stated";
  const demand = [...new Set(entries.map((e) => e.demand).filter(Boolean))].join("; ") || "Not stated";
  const tactics = [...new Set(entries.flatMap((e) => e.tactics))].map((t) => TACTIC_COPY[t].sentence);
  const quotes = entries.filter((e) => e.quote && e.level !== "listening").slice(-5);
  return [
    "SCAM CALL REPORT (prepared by Kavach)",
    `Date: ${opts.date}`,
    `Platform: ${opts.platform}`,
    `Claimed identity: ${identity}`,
    `Demand: ${demand}`,
    `Tactics heard: ${tactics.length ? tactics.join("; ") : "None recorded"}`,
    "Key quotes (translated to English by Kavach):",
    ...(quotes.length ? quotes.map((q) => `  ${q.clock}  "${q.quote}"`) : ["  None recorded"]),
    "",
    "Report at cybercrime.gov.in or call helpline 1930.",
    "This report was generated automatically from the call audio and may contain errors.",
  ].join("\n");
}
