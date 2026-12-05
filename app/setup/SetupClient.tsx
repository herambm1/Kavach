"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { CaseHeader } from "@/components/CaseHeader";
import { QrCode } from "@/components/QrCode";
import { VoiceEnroll } from "@/components/VoiceEnroll";
import { useSettings } from "@/hooks/useSettings";
import { randomId, saveSettings, type Settings } from "@/lib/storage";

const inputClass = "mt-1 h-14 w-full max-w-[420px] rounded-control border border-ink bg-paper px-3 text-[19px]";

/** Family protection setup: who we protect, who we alert, and which family voice to compare against. */
export function SetupClient() {
  const saved = useSettings();
  const [draft, setDraft] = useState<Partial<Settings>>({});
  const [testState, setTestState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [testMessage, setTestMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);

  const value: Settings = { ...saved, ...draft };
  const update = (patch: Partial<Settings>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setStorageFailed(!saveSettings({ ...value, ...patch }));
  };

  const topic = value.ntfyTopic;
  const topicUrl = topic ? `https://ntfy.sh/${topic}` : "";

  const sendTest = async () => {
    setTestState("sending");
    try {
      const res = await fetch("/api/alert/test", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic, userLabel: value.userLabel, userPhone: value.userPhone }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setTestState(res.ok ? "sent" : "failed");
      setTestMessage(res.ok ? "" : (body.error ?? "The test alarm could not be sent."));
    } catch {
      setTestState("failed");
      setTestMessage("The test alarm could not be sent. Check your internet connection.");
    }
  };

  return (
    <>
      <CaseHeader parts={["FAMILY SETUP", "SAVED ON THIS DEVICE ONLY"]} />
      <h1 className="mt-6 font-display text-[48px] font-semibold leading-[52px]">Set it up for Mom and Dad</h1>
      <p className="mt-4 max-w-[64ch] text-ink-2">
        Three short parts. Nothing is sent to us: your choices stay in this browser.
      </p>
      {storageFailed && (
        <p role="alert" className="mt-4 border-l-4 border-signal bg-paper-2 px-4 py-3">
          This browser would not save your choices. Please allow site data and try again.
        </p>
      )}

      <section className="mt-12 grid gap-8 border-t border-ink pt-6 lg:grid-cols-[80px_1fr]" aria-labelledby="s1">
        <span className="font-display text-[56px] font-semibold leading-none text-trust">1</span>
        <div>
          <h2 id="s1" className="font-display text-[32px] font-semibold leading-[38px]">Who are we protecting?</h2>
          <label className="mt-4 block">
            <span className="font-medium">Name used in alerts</span>
            <input className={inputClass} value={value.userLabel} onChange={(e) => update({ userLabel: e.target.value })} placeholder="For example: Mom" autoComplete="off" />
          </label>
          <label className="mt-4 block">
            <span className="font-medium">Their phone number (optional, adds a Call button to the alert)</span>
            <input className={inputClass} value={value.userPhone} onChange={(e) => update({ userPhone: e.target.value })} inputMode="tel" placeholder="+91 98765 43210" autoComplete="off" />
          </label>
        </div>
      </section>

      <section className="mt-12 grid gap-8 border-t border-ink pt-6 lg:grid-cols-[80px_1fr]" aria-labelledby="s2">
        <span className="font-display text-[56px] font-semibold leading-none text-trust">2</span>
        <div>
          <h2 id="s2" className="font-display text-[32px] font-semibold leading-[38px]">Who should we alert?</h2>
          <p className="mt-2 max-w-[64ch] text-ink-2">
            When a scam is confirmed, this person&apos;s phone gets a loud alarm with a one-tap button to call helpline 1930.
          </p>
          <label className="mt-4 block">
            <span className="font-medium">Their name</span>
            <input className={inputClass} value={value.contactName} onChange={(e) => update({ contactName: e.target.value })} placeholder="For example: Rohan" autoComplete="off" />
          </label>

          <div className="mt-6">
            {topic ? (
              <div className="flex flex-wrap items-start gap-6">
                <div>
                  <p className="label-mono text-ink-2">Alert code</p>
                  <p className="mt-1 break-all font-mono text-[24px] leading-[32px]">{topic}</p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => void navigator.clipboard.writeText(topic).then(() => setCopied(true))}
                    >
                      {copied ? "Copied" : "Copy code"}
                    </Button>
                    <Button variant="secondary" onClick={() => update({ ntfyTopic: randomId("kavach-", 14) })}>
                      Make a new code
                    </Button>
                  </div>
                </div>
                <QrCode value={topicUrl} label="QR code that opens the alert channel" />
              </div>
            ) : (
              <Button onClick={() => update({ ntfyTopic: randomId("kavach-", 14) })}>Make an alert code →</Button>
            )}
          </div>

          {topic && (
            <>
              <ol className="mt-6 max-w-[64ch] list-decimal space-y-1 pl-6">
                <li>On {value.contactName || "their"} phone, install the free app <strong>ntfy</strong> (Android or iPhone).</li>
                <li>Open the app, tap Add, and enter the alert code above (or scan the QR code).</li>
                <li>Press the button below. A test alarm should arrive within seconds.</li>
              </ol>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Button onClick={() => void sendTest()} disabled={testState === "sending"}>
                  {testState === "sending" ? "Sending" : "Send test alarm"}
                </Button>
                {testState === "sent" && <span className="label-mono text-confirm" role="status">TEST ALARM SENT</span>}
                {testState === "failed" && <span className="text-signal" role="alert">{testMessage}</span>}
              </div>
              <p className="mt-4 max-w-[64ch] text-[15px] leading-[22px] text-ink-2">
                Anyone who knows the alert code can read the alerts. Share it only with {value.contactName || "your contact"}.
              </p>
            </>
          )}
        </div>
      </section>
      <section className="mt-12 grid gap-8 border-t border-ink pt-6 lg:grid-cols-[80px_1fr]" aria-labelledby="s3">
        <span className="font-display text-[56px] font-semibold leading-none text-trust">3</span>
        <div>
          <h2 id="s3" className="font-display text-[32px] font-semibold leading-[38px]">Save a family voice</h2>
          <VoiceEnroll settings={value} />
        </div>
      </section>
    </>
  );
}
