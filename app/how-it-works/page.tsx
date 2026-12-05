import type { Metadata } from "next";
import { AnnotatedTranscript } from "@/components/AnnotatedTranscript";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { CaseHeader } from "@/components/CaseHeader";
import { SectionLabel } from "@/components/SectionLabel";
import { CLONED_SON_EXAMPLE, DIGITAL_ARREST_EXAMPLE, NORMAL_CALL_EXAMPLE } from "@/lib/examples";

export const metadata: Metadata = { title: "How it works | Kavach" };

const RULES = [
  ["Strong signal", "Scam script 0.75 or more · AI voice 0.8 or more · suspicious video 0.8 or more · saved family voice does not match"],
  ["Medium signal", "Scam script 0.5 or more · AI voice 0.6 or more · suspicious video 0.6 or more"],
  ["Scam", "Two strong signals, or one strong and one medium, or a script score of 0.9 or more that also asks for money, an OTP or a remote-access app"],
  ["Caution", "Any one strong signal, or two medium signals"],
  ["No scam signs yet", "Everything else. Kavach never says a call is safe"],
  ["Confirmation", "A final scam verdict needs two scam chunks in a row, or one chunk where three signals fire. Once confirmed it stays until you dismiss it"],
];

const STACK = [
  ["Gemini (Google)", "Listens to the audio, translates it to English, finds scam tactics, reads one picture of the call. Structured JSON output. Also makes the sample voices."],
  ["Detectif Aletheia", "Says whether a voice is AI-generated. Needs about 10 seconds of speech to be reliable, so Kavach sends a 20 second window."],
  ["Detectif Eidos", "Compares a voice with a saved family voice, and checks for an AI voice in the same request."],
  ["ntfy", "Pushes a loud alarm to the family phone. No account needed."],
  ["Next.js on Vercel", "Server routes keep every key off the device. Settings live in your browser."],
];

/** Long-form explanation for evaluators and families: architecture, rules, scenarios, privacy, stack. */
export default function HowItWorks() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10">
      <CaseHeader parts={["HOW IT WORKS", "THE RULES IN FULL"]} />
      <h1 className="mt-6 max-w-[18ch] font-display text-[48px] font-semibold leading-[52px] sm:text-[64px] sm:leading-[68px]">
        How Kavach decides to tell you to hang up
      </h1>
      <p className="mt-6 max-w-[64ch] text-ink-2">
        Scammers at the hook stage need you scared, rushed and quiet. Kavach looks for exactly that, with several independent
        checks, and only raises a full alarm when they agree.
      </p>

      <section className="mt-14" aria-labelledby="arch-h">
        <SectionLabel>01 — THE PIPELINE</SectionLabel>
        <h2 id="arch-h" className="sr-only">The pipeline</h2>
        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ArchitectureDiagram />
          </div>
          <ol className="max-w-[48ch] space-y-4 text-ink-2 lg:col-span-5">
            <li>Your browser captures the call&apos;s sound as raw audio and cuts it into 10 second WAV files. Silent parts are skipped.</li>
            <li>While Kavach is speaking its own warning, the chunk is discarded, so it never analyses its own voice.</li>
            <li>Gemini, Aletheia and Eidos read the chunk in parallel. If one fails or times out, the screen shows that check as unavailable and the rest carry on.</li>
            <li>Fusion combines what came back. The verdict is smoothed over two chunks before a full alarm.</li>
            <li>Kavach speaks, rings your family and shows helpline 1930. It cannot hang up for you, because a browser cannot end another app&apos;s call.</li>
          </ol>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="rules-h">
        <SectionLabel>02 — THE FUSION RULES</SectionLabel>
        <h2 id="rules-h" className="sr-only">Fusion rules</h2>
        <table className="mt-4 w-full border-collapse text-left">
          <caption className="sr-only">How signals combine into a verdict</caption>
          <tbody>
            {RULES.map(([k, v]) => (
              <tr key={k} className="border-b border-rule align-top">
                <th scope="row" className="label-mono w-[200px] py-4 pr-4 font-medium text-ink-2">{k}</th>
                <td className="py-4">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-16" aria-labelledby="scen-h">
        <SectionLabel>03 — THREE SCENARIOS</SectionLabel>
        <h2 id="scen-h" className="sr-only">Three scenarios</h2>
        <div className="mt-6 space-y-14">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 className="font-display text-[28px] font-semibold leading-[34px]">A. The digital-arrest video call</h3>
              <p className="mt-2 text-ink-2">A fake police officer. Authority, threat and secrecy first, then the money demand. Expected: caution, then scam once the money demand repeats.</p>
            </div>
            <div className="lg:col-span-8"><AnnotatedTranscript lines={DIGITAL_ARREST_EXAMPLE} /></div>
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 className="font-display text-[28px] font-semibold leading-[34px]">B. The cloned family voice</h3>
              <p className="mt-2 text-ink-2">A voice that sounds like your son. The family-emergency story, urgency and secrecy fire together, and the voice check can add a fake-AI-voice or no-match signal.</p>
            </div>
            <div className="lg:col-span-8"><AnnotatedTranscript lines={CLONED_SON_EXAMPLE} /></div>
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 className="font-display text-[28px] font-semibold leading-[34px]">C. A normal call (control)</h3>
              <p className="mt-2 text-ink-2">Friends planning dinner. No tactics, no money, no secrecy. Kavach stays quiet.</p>
            </div>
            <div className="lg:col-span-8"><AnnotatedTranscript lines={NORMAL_CALL_EXAMPLE} /></div>
          </div>
          <p className="label-mono text-ink-2">These three are scripted examples. To see real results, run the sample recordings on the Check a recording page.</p>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="priv-h">
        <SectionLabel>04 — PRIVACY</SectionLabel>
        <h2 id="priv-h" className="sr-only">Privacy</h2>
        <ul className="mt-4 max-w-[64ch] space-y-3">
          <li>Kavach does not store recordings and keeps no database. Nothing is logged except errors.</li>
          <li>Each 10 second chunk goes through our server to Google Gemini, and to Detectif when a voice check runs, for analysis only. Their own terms apply to that processing.</li>
          <li>Your alert contact, alert code and saved-voice id stay in this browser&apos;s local storage.</li>
          <li>Anyone who knows the alert code can read the alerts. Keep it between you and your contact.</li>
        </ul>
      </section>

      <section className="mt-16" aria-labelledby="stack-h">
        <SectionLabel>05 — WHAT IT IS BUILT WITH</SectionLabel>
        <h2 id="stack-h" className="sr-only">Technology</h2>
        <dl className="mt-4">
          {STACK.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-b border-rule py-4 sm:grid-cols-[220px_1fr]">
              <dt className="font-medium">{k}</dt>
              <dd className="max-w-[64ch] text-ink-2">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
