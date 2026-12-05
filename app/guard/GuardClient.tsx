"use client";

import Link from "next/link";
import { useState } from "react";
import { AnnotatedTranscript } from "@/components/AnnotatedTranscript";
import { Button } from "@/components/Button";
import { CaseHeader } from "@/components/CaseHeader";
import { LevelMeter } from "@/components/LevelMeter";
import { ScamTakeover } from "@/components/ScamTakeover";
import { buildLedger, SignalLedger } from "@/components/SignalLedger";
import { StatusRing } from "@/components/StatusRing";
import { voiceAdvice } from "@/lib/advice";
import { TACTIC_COPY } from "@/lib/copy";
import { useCallGuard } from "@/hooks/useCallGuard";
import { useSettings } from "@/hooks/useSettings";

const STEPS = [
  "Pick the window or tab with your call",
  "Turn on Share audio",
  "Press Share",
];

/** Elderly-proof live guard: one action per screen, large type, nothing to read twice. */
export function GuardClient() {
  const g = useCallGuard();
  const settings = useSettings();
  const [copied, setCopied] = useState(false);

  const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  if (g.status === "alerted") {
    return (
      <section>
        <p className={`label-mono ${g.alertMessage ? "text-signal" : "text-confirm"}`}>
          {g.alertMessage
            ? g.alertMessage.toUpperCase()
            : settings.ntfyTopic
              ? `ALERT SENT TO ${settings.contactName.toUpperCase() || "YOUR CONTACT"} · ${g.alertedAt}`
              : `NO FAMILY CONTACT SET · ${g.alertedAt}`}
        </p>
        <h1 className="mt-4 font-display text-[64px] font-semibold leading-[1] ">Hang up. Then do this.</h1>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Button href="tel:1930" size="lg">Call 1930</Button>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="inline-flex h-[72px] items-center justify-center rounded-control border border-ink px-6 text-[24px] font-semibold">
            Report at cybercrime.gov.in
          </a>
        </div>
        <div className="mt-14">
          <CaseHeader parts={["CASE REPORT", "SHARED SCREEN OR TAB", date, g.alertedAt]} />
          <pre className="mt-4 whitespace-pre-wrap border border-rule bg-paper-2 p-4 font-mono text-[14px] leading-[22px]">{g.report}</pre>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              void navigator.clipboard.writeText(g.report).then(() => setCopied(true));
            }}
          >
            {copied ? "Copied" : "Copy report"}
          </Button>
        </div>
      </section>
    );
  }

  if (g.status === "guarding") {
    const showScam = g.level === "scam" && !g.dismissed;
    const headline =
      g.level === "warning" ? "Be careful. This call has scam signs." : g.level === "scam" ? "Scam signs were found." : "Listening for scam signs";
    const topReason = g.latest?.reasonPlain;
    return (
      <>
        {showScam && (
          <ScamTakeover
            reason={[g.latest?.reasonPlain, voiceAdvice(g.voice, settings.enrolled[0]?.label)].filter(Boolean).join(" ")}
            contactName={settings.contactName}
            busy={g.busyAlert}
            onAlert={() => void g.sendAlert()}
            onDismiss={g.dismissScam}
          />
        )}
        <div className="grid gap-10 lg:grid-cols-[360px_1fr]">
          <div>
            <StatusRing level={g.level} seconds={g.seconds} />
            <h1 className={`mt-6 font-display text-[40px] font-semibold leading-[44px] ${g.level === "warning" ? "text-caution" : ""}`}>{headline}</h1>
            {g.level !== "listening" && topReason && <p className="mt-3 text-[24px] leading-[34px]">{[topReason, voiceAdvice(g.voice, settings.enrolled[0]?.label)].filter(Boolean).join(" ")}</p>}
            {g.level === "listening" && <p className="mt-3 text-ink-2">No scam signs found yet. Keep your call going and stay alert.</p>}
            <div className="mt-6">
              <LevelMeter history={g.levels} />
            </div>
            <Button variant="secondary" className="mt-8" onClick={g.stop}>
              Stop guarding
            </Button>
          </div>
          <div>
            <h2 className="label-mono mb-2 text-ink-2">What is being said</h2>
            {g.lines.length > 0 ? (
              <AnnotatedTranscript lines={g.lines.slice(-4)} large />
            ) : (
              <p className="border-y border-rule py-6 text-ink-2">Words appear here about 10 seconds after someone speaks.</p>
            )}
            <h2 className="label-mono mb-2 mt-10 text-ink-2">What each check found</h2>
            <SignalLedger
              compact
              rows={buildLedger({ signals: g.latest?.signals ?? null, voice: g.voice, voiceUnavailable: g.voiceUnavailable, videoUnavailable: !!g.latest?.unavailable.includes("suspicious_video"), enrolled: settings.enrolled.length > 0 })}
            />
            {g.latest && g.latest.tactics.length > 0 && (
              <p className="mt-4 text-[15px] leading-[22px] text-ink-2">
                Heard: {g.latest.tactics.map((t) => TACTIC_COPY[t].sentence.toLowerCase()).join(", ")}.
              </p>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <section>
      {g.status === "error" && (
        <p role="alert" className="mb-8 border-l-4 border-signal bg-paper-2 px-4 py-4 text-[24px] leading-[34px]">
          {g.error}
        </p>
      )}
      <h1 className="font-display text-[64px] font-semibold leading-[1]">Guard my call</h1>
      <p className="mt-4 max-w-[64ch] text-[24px] leading-[34px] text-ink-2">
        Kavach listens to your call and tells you to hang up if it hears a scam.
      </p>
      <div className="mt-8">
        <Button size="lg" onClick={() => void g.start()} disabled={g.status === "requesting"}>
          {g.status === "requesting" ? "Waiting for you to choose" : g.status === "error" ? "Try again →" : "Guard my call →"}
        </Button>
      </div>
      <ol className="mt-14 grid gap-8 border-t border-ink pt-8 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s}>
            <span className="font-display text-[48px] font-semibold leading-none text-trust">{i + 1}</span>
            <p className="mt-2 text-[24px] leading-[34px]">{s}</p>
          </li>
        ))}
      </ol>
      <p className="mt-10 text-[19px]">
        No call right now?{" "}
        <Link href="/check" className="font-semibold text-trust underline underline-offset-4">
          Try a sample →
        </Link>
      </p>
    </section>
  );
}
