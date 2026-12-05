import { Button } from "@/components/Button";
import { SectionLabel } from "@/components/SectionLabel";
import { TakeoverPreview } from "@/components/ScamTakeover";
import { HeroCase } from "@/components/HeroCase";
import { EvidenceThread } from "@/components/art/EvidenceThread";
import { Magnifier } from "@/components/art/Magnifier";
import { NoirScene } from "@/components/art/NoirScene";
import { BRAND } from "@/lib/brand";
import { DIGITAL_ARREST_EXAMPLE } from "@/lib/examples";

const MOVES = [
  { n: "01", name: "Authority", line: "“This is Inspector Sharma, Mumbai Cyber Crime Branch.”" },
  { n: "02", name: "Fear", line: "“A parcel in your name had drugs. You are under digital arrest.”" },
  { n: "03", name: "Secrecy", line: "“Do not disconnect. Do not tell your family.”" },
  { n: "04", name: "Money", line: "“Transfer the money to the verification account. You have ten minutes.”" },
];

const CHECKS = [
  { name: "Scam script", reads: "What is said: authority, threats, deadlines, secrecy, requests for money or an OTP. Works on Hindi, Hinglish and English.", by: "Gemini, from the audio" },
  { name: "Fake AI voice", reads: "Whether the speaking voice is machine-generated.", by: "Detectif Aletheia" },
  { name: "Suspicious video", reads: "A staged police backdrop, a uniform or ID held to the camera, a face that looks too still.", by: "Gemini, from one picture of the call" },
  { name: "Family voice", reads: "Whether the voice matches a family member you saved. A mismatch is a strong warning.", by: "Detectif Eidos" },
];

const STEPS = [
  "Open Family setup and type the name of the person who should be alerted.",
  "Make an alert code. On their phone, install the free app ntfy and add the code, or scan the QR code.",
  "Send the test alarm. When it rings on their phone, setup is done.",
  "Optional: save a family member’s voice so Kavach can notice a cloned one.",
];

const ROADMAP = [
  { status: "NEXT", item: "Kavach Guardian Line: merge an AI number into any normal phone call (three-way conference) through Exotel, so feature phones are protected too." },
  { status: "NEXT", item: "Shared scam-number intelligence, reported to 1930 and cybercrime.gov.in." },
  { status: "PLANNED", item: "Native Android companion with on-device detection and one-tap hang-up." },
  { status: "PLANNED", item: "WhatsApp voice-note check from the Android share sheet." },
  { status: "PLANNED", item: "Hindi and regional-language interface, and a family dashboard with alert history." },
];

/** Full-width band holding a centred 1200px column. `tint` fills the band with the inset paper colour. */
function Band({ children, tint = false }: { children: React.ReactNode; tint?: boolean }) {
  return (
    <div className={tint ? "border-y border-rule bg-paper-2" : ""}>
      <div className="mx-auto max-w-[1200px] px-4">{children}</div>
    </div>
  );
}

/** Landing page: pitch, the annotated-transcript signature, how it works, setup and roadmap. */
export default function Home() {
  return (
    <main>
      <div className="relative overflow-hidden border-y-2 border-ink bg-noir text-paper">
      <NoirScene />
      <div className="relative z-10 mx-auto max-w-[1200px] px-4">
      <section className="grid grid-cols-[minmax(0,1fr)] gap-12 pb-28 pt-14 lg:grid-cols-12 lg:pb-32 lg:pt-20">
        <div className="lg:col-span-6">
          <h1 className="font-display text-[44px] font-semibold leading-[1.05] sm:text-[72px] sm:leading-[76px]">
            The voice sounds real. The script <em className="font-normal italic">never</em> is.
          </h1>
          <p className="mt-6 max-w-[48ch] text-[19px] leading-[30px] text-paper/85">
            Kavach listens to video and voice calls as they happen. It catches the scam script, the cloned voice and the fake
            officer, and tells you to hang up before any money moves.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/guard" variant="inverse">Guard a call →</Button>
            <Button href="/check" variant="ghost-light">Hear a sample scam call</Button>
          </div>
          <p className="label-mono mt-8 text-paper/70">{BRAND.tagline}</p>
        </div>
        <div className="lg:col-span-6">
          <HeroCase lines={[DIGITAL_ARREST_EXAMPLE[0], DIGITAL_ARREST_EXAMPLE[2], DIGITAL_ARREST_EXAMPLE[4]]} />
        </div>
      </section>
      </div>
      </div>

      <Band tint>
      <section className="py-14" aria-labelledby="setup-h">
        <SectionLabel>01 — SET IT UP FOR MOM AND DAD</SectionLabel>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="setup-h" className="font-display text-[32px] font-semibold leading-[38px] sm:text-[40px] sm:leading-[46px]">
              Set it up once.
            </h2>
            <ol className="mt-6 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s} className="grid grid-cols-[48px_1fr] gap-3">
                  <span className="font-display text-[40px] font-semibold leading-none text-trust">{i + 1}</span>
                  <p className="max-w-[56ch]">{s}</p>
                </li>
              ))}
            </ol>
            <Button href="/setup" className="mt-8">Open Family setup →</Button>
          </div>
          <div className="lg:col-span-5">
            <p className="label-mono mb-2 text-ink-2">What their phone shows</p>
            <div className="border border-ink p-5">
              <p className="label-mono text-ink-2">NTFY · NOW</p>
              <p className="mt-2 font-semibold">SCAM ALERT: Mom may be on a scam call</p>
              <p className="mt-1 text-ink-2">Hang up. A caller claims to be police and demands money.</p>
              <div className="mt-4 flex gap-3">
                <span className="rounded-control border border-ink px-3 py-1 text-[15px]">Call 1930</span>
                <span className="rounded-control border border-ink px-3 py-1 text-[15px]">Call Mom</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      </Band>

      <Band>
      <section className="py-14" aria-labelledby="hook-h">
        <SectionLabel>02 — HOW A SCAM HOOKS YOU</SectionLabel>
        <h2 id="hook-h" className="mt-4 max-w-[22ch] font-display text-[32px] font-semibold leading-[38px] sm:text-[40px] sm:leading-[46px]">
          Four moves, in the same order, every time.
        </h2>
        <div className="relative mt-16">
          <EvidenceThread />
          <ol className="grid gap-5 md:grid-cols-4">
            {MOVES.map((m, i) => (
              <li
                key={m.n}
                className={`border border-ink bg-sheet p-5 pt-8 ${i % 2 ? "md:rotate-[0.6deg]" : "md:-rotate-[0.6deg]"}`}
              >
                <p className="exhibit-tag label-mono text-ink-2">EXHIBIT {m.n}</p>
                <p className="mt-3 font-display text-[28px] font-semibold leading-[34px]">{m.name}</p>
                <p className="mt-3 font-display text-[19px] italic leading-[28px] text-ink-2">{m.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      </Band>

      <Band tint>
      <section className="py-14" aria-labelledby="checks-h">
        <SectionLabel>03 — THREE CHECKS, ONE VERDICT</SectionLabel>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="checks-h" className="font-display text-[32px] font-semibold leading-[38px] sm:text-[40px] sm:leading-[46px]">
              One suspicious word never sounds the alarm.
            </h2>
            <p className="mt-4 max-w-[48ch] text-ink-2">
              Kavach reads each 10 seconds of the call with independent checks. A full alarm needs two of them to agree, and
              needs that to happen on two parts of the call in a row. A friend saying &ldquo;police&rdquo; at dinner stays quiet.
            </p>
            <p className="mt-4 max-w-[48ch] text-ink-2">
              If a check cannot run, the screen says so. Kavach never fills the gap with a guess.
            </p>
            <Magnifier className="mt-8 hidden h-[300px] w-[300px] sm:block" />
          </div>
          <div className="overflow-x-auto lg:col-span-7">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">What each check looks for</caption>
              <thead>
                <tr className="label-mono border-b border-ink text-ink-2">
                  <th scope="col" className="py-2 pr-4 font-medium">Check</th>
                  <th scope="col" className="py-2 pr-4 font-medium">What it reads</th>
                  <th scope="col" className="py-2 font-medium">Done by</th>
                </tr>
              </thead>
              <tbody>
                {CHECKS.map((c) => (
                  <tr key={c.name} className="border-b border-rule align-top">
                    <th scope="row" className="py-3 pr-4 font-medium">{c.name}</th>
                    <td className="py-3 pr-4 text-[17px] leading-[26px] text-ink-2">{c.reads}</td>
                    <td className="label-mono py-3 text-ink-2">{c.by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Button href="/how-it-works" variant="secondary" className="mt-6">See the rules in full →</Button>
          </div>
        </div>
      </section>

      </Band>
      <Band>
      <section className="py-14" aria-labelledby="parents-h">
        <SectionLabel>04 — BUILT FOR OUR PARENTS</SectionLabel>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="label-mono mb-2 text-ink-2">The alarm screen, as it appears</p>
            <TakeoverPreview reason="A caller claims to be police and demands money." contactName="Rohan" />
          </div>
          <div className="lg:col-span-5">
            <h2 id="parents-h" className="font-display text-[32px] font-semibold leading-[38px] sm:text-[40px] sm:leading-[46px]">
              One screen. One thing to do.
            </h2>
            <ul className="mt-6 divide-y divide-rule border-y border-rule">
              {[
                ["Large type", "Headlines at 88 pixels, body text at 24."],
                ["A spoken warning", "Kavach says “Hang up now” aloud and beeps."],
                ["One tap to alert family", "Their phone rings loudly with a button to call 1930."],
                ["Never says “safe”", "The best Kavach will say is “No scam signs found yet.”"],
              ].map(([t, d]) => (
                <li key={t} className="py-4">
                  <p className="font-display text-[22px] font-semibold leading-[28px]">{t}</p>
                  <p className="text-ink-2">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      </Band>
      <Band>
      <section className="py-14" aria-labelledby="next-h">
        <SectionLabel>05 — WHAT&apos;S NEXT</SectionLabel>
        <h2 id="next-h" className="sr-only">Roadmap</h2>
        <ul className="mt-4 border-b border-ink">
          {ROADMAP.map((r) => (
            <li key={r.item} className="grid gap-2 border-t border-rule py-4 sm:grid-cols-[120px_1fr]">
              <span className="label-mono text-ink-2">{r.status}</span>
              <span className="max-w-[72ch]">{r.item}</span>
            </li>
          ))}
        </ul>
      </section>
      </Band>
    </main>
  );
}
