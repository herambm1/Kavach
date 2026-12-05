# Kavach

**Spot it. Stop it. Before it costs anything.**

Kavach is a live call guard against AI-powered scams. It listens to a video or voice call as it happens, recognises the scam script, the cloned voice and the fake "officer", and tells the user to **hang up before any money moves**, while ringing their family's phone.

> **Live app:** <!-- TODO: paste your Vercel URL --> `https://YOUR-VERCEL-URL.vercel.app`
> **System status (live health checks):** <!-- TODO: same URL + /status --> `https://YOUR-VERCEL-URL.vercel.app/status`

Built solo for **PromptWars x Quad Bengaluru**, theme **"Fraud Shield: Fighting AI-Powered Scams"**, targeting **stage 02, The Hook**: the moment a scammer builds trust and panic.

**At a glance**

| | |
|---|---|
| Stack | Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Vitest 5 |
| AI | Google Gemini (audio and vision understanding, structured JSON output, TTS), Detectif.ai Aletheia (AI-voice detection) and Eidos (speaker verification) |
| Alerting | ntfy.sh push alarms, helpline 1930, cybercrime.gov.in |
| Tests | 56 unit tests in 11 files (`npm test`), plus a deployed-app smoke test (`npm run check`) |
| Data | No database, no accounts. Settings live in the user's browser only |

---

## Contents

1. [The problem](#the-problem)
2. [What Kavach does](#what-kavach-does)
3. [Feature tour](#feature-tour)
4. [How it works](#how-it-works)
5. [Smart, not noisy: the decision logic](#smart-not-noisy-the-decision-logic)
6. [Scenarios](#scenarios)
7. [Built for elderly users](#built-for-elderly-users)
8. [Design](#design)
9. [Engineering quality](#engineering-quality)
10. [Try it in 30 seconds](#try-it-in-30-seconds)
11. [Run locally, environment variables, tests](#run-locally)
12. [Project structure](#project-structure)
13. [Honest limits](#honest-limits)
14. [What's next](#whats-next)

---

## The problem

In the hook stage a scam is won or lost in a few minutes. The caller needs the victim **scared, rushed and quiet**:

1. **Authority.** "This is Inspector Sharma, Mumbai Cyber Crime Branch."
2. **Fear.** "A parcel in your name had drugs. You are under digital arrest."
3. **Secrecy.** "Do not disconnect. Do not tell your family."
4. **Money.** "Transfer the money to the verification account. You have ten minutes."

AI makes each step more convincing: cloned voices of relatives ("Papa, I had an accident"), and staged police video calls with uniforms and station backdrops. The people most at risk are elderly parents, first-time smartphone users, students and job seekers, who are frightened and have no time to think.

What is true, and what Kavach repeats on screen: real police, courts and banks never arrest anyone or ask for money or an OTP on a call, and "digital arrest" does not exist in Indian law.

## What Kavach does

- **Reads the scam script.** Gemini listens to each 10 seconds of the call (Hindi, Hinglish, English or regional languages), translates it, and flags the manipulation tactics in it.
- **Detects fake AI voices and suspicious video.** Detectif Aletheia scores whether a voice is machine-generated. Gemini vision reads one frame of the call for staged backdrops, flashed IDs and unnaturally still faces.
- **Verifies a family voice.** Save a relative's voice once. Detectif Eidos then reports when a caller claiming to be them does not match.
- **Stops and alerts before money moves.** A full-screen "HANG UP NOW", a spoken warning and beep, a loud push alarm on the family phone, one-tap helpline 1930, and a copyable case report for cybercrime.gov.in.

Kavach **warns and alerts; the user hangs up.** It never claims to end calls itself (a browser cannot hang up another app's call), and it **never tells a user a call is "safe"**. The best state it will show is "No scam signs found yet."

---

## Feature tour

### Live call guard: `/guard`
The core feature. The user presses one button, picks the window or tab with their call (Google Meet, WhatsApp Web, or the whole screen on Windows for WhatsApp Desktop), and turns on **Share audio**.

- Captures the call's sound with the **Web Audio API and an AudioWorklet** as raw PCM, downsampled to **16 kHz mono 16-bit WAV**, cut into **10-second chunks**. (Gemini does not accept WebM, so MediaRecorder output is deliberately not used. Every chunk is a valid standalone file.)
- Grabs one **JPEG frame** (max 720 px) from the shared video for the visual check.
- Shows live state: a status ring with a timer, a field-recorder level meter, the live **annotated transcript**, and the **signal ledger**.
- **Caution** state: amber ring, "Be careful", and the single top reason. If only the voice check fired, the headline says "This voice may be an AI copy" rather than claiming the words were a scam.
- **Scam** state: an instant full-screen red takeover (`role="alertdialog"`, focus trapped) with "HANG UP NOW", one reason, one fact ("Real police never arrest anyone on a video call"), a spoken warning and a beep. One primary button: "Alert {contact}", or "Call 1930 now" if no contact is saved. A text link "I'm sure it's fine" dismisses it.
- **Alerted** state: confirmation, big "Call 1930" and "Report at cybercrime.gov.in" buttons, and a **case report** (claimed identity, demand, tactics heard, key quotes) with "Copy report".
- **No feedback loop.** While Kavach is speaking its own warning (and for 1 second after), chunks are marked muted and are never analysed, so it cannot react to its own voice.
- **Never crashes the loop.** If a chunk's analysis fails, the guard keeps going. If the network falls behind, extra chunks are dropped instead of queued.

### Check a recording: `/check`
Upload any audio or video file, or run one of four built-in samples. Each file is decoded in the browser, cut into 10-second chunks and sent through the **same real pipeline** as a live call. Results show a coloured timeline strip (one cell per 10 seconds), the annotated transcript, the signal ledger, the claimed identity and demand, and a round verdict stamp showing the **highest level reached**. Samples:

| Sample | What it is | Expected |
|---|---|---|
| Fake police call | AI voices, "digital arrest" script | Caution, then **Scam** |
| Cloned son's voice | AI voice, family emergency, money, secrecy | **Scam** (script plus AI voice) |
| Normal call (real human voice, control) | A real person's voice, ordinary chat | Stays at "listening" |
| AI voice, harmless script | AI voices planning dinner | **Caution** only, never Scam |

### Family setup: `/setup`
Three numbered sections on one page, saved only in the browser:
1. **Who are we protecting.** A name (and optional phone number) used in alerts.
2. **Who should we alert.** A contact name, a generated **ntfy alert code**, a copy button, a **QR code**, three install steps, and **"Send test alarm"**. The family member installs the free ntfy app and subscribes to the code.
3. **Save a family voice.** The user records a reading passage (20 to 55 seconds, with a level meter and playback) and saves it to Detectif Eidos for later comparison.

### System status: `/status`
Live health checks against the real services using the deployed keys: environment variables (names only), a live Gemini call, the TTS model, the Detectif key and credit balance, and ntfy.sh. Shows PASS, WARN or FAIL per check. No key values are ever shown. The same data is available as JSON at `/api/health` (HTTP 503 if any check fails).

### How it works: `/how-it-works`
A long-form page with a hand-built SVG architecture diagram, the fusion rules as a table, the three scenarios as annotated transcripts, a privacy note and the technology list.

---

## How it works

```mermaid
flowchart LR
  A[Call tab or screen audio] --> B[10 s chunks, 16 kHz mono WAV]
  B --> C[Gemini: words, tactics, video frame]
  B --> D[Detectif Aletheia: AI voice, 20 s window]
  B --> E[Detectif Eidos: family voice match]
  C --> F[Multi-signal fusion]
  D --> F
  E --> F
  F --> G[Verdict, confirmed over 2 chunks]
  G --> H[Spoken warning and beep]
  G --> I[Family alarm via ntfy]
  G --> J[1930 and cybercrime report]
```

Per chunk, `POST /api/analyze` runs Gemini and (when the throttle allows) Detectif **in parallel** with `Promise.allSettled`. If either fails or times out, that check is reported as **unavailable** in the UI and the rest carry on. Nothing is mocked: every verdict comes from real API calls.

| Signal | Source | Needs |
|---|---|---|
| **Scam script** | Gemini, from audio plus rolling 60-second transcript context | Any 10 s chunk with speech |
| **Fake AI voice** | Detectif Aletheia | A 20 s window (current chunk plus previous), at least 10 s of speech for reliability |
| **Suspicious video** | Gemini vision, from one JPEG frame | A shared video track |
| **Family voice mismatch** | Detectif Eidos (verify and deepfake detection in one request) | An enrolled voice |

**Credit-aware voice checks.** Detectif is used on the first 20 s window, then every second chunk, and always when Gemini's script score is 0.3 or higher. Not enough speech ("insufficient speech") is treated as "no reading", not an error. Out of credits or a bad key disables voice checks for the session and the UI says so.

---

## Smart, not noisy: the decision logic

Fusion is a **pure, unit-tested function** (`lib/fusion.ts`). Each signal is graded strong or medium:

| Signal | Medium | Strong |
|---|---|---|
| Scam script | 0.5 or more | 0.75 or more |
| AI voice | 0.6 or more | 0.8 or more |
| Suspicious video | 0.6 or more | 0.8 or more |
| Family voice | n/a | does not match the saved voice |

| Level | Rule |
|---|---|
| **Scam** | two strong signals, **or** one strong plus one medium, **or** a script score of 0.9 or more that also asks for money, an OTP or a remote-access app |
| **Caution** | any one strong signal, **or** two medium signals |
| **Listening** | everything else |

**Smoothing** (`lib/smoothing.ts`, also unit-tested): a final Scam needs **two consecutive** scam chunks, or a single chunk where three signals fire. A first scam chunk is shown as Caution. Once confirmed, Scam **latches** until the user dismisses it. A single frightening word never triggers the alarm, and the control scenario never reaches red.

**Prompt design** (`lib/prompts.ts`): the Gemini prompt encodes Indian scam patterns (digital arrest; fake CBI, police, ED, customs, TRAI and RBI; courier parcels with drugs; KYC and bank-block threats; fake jobs and investments; lottery; cloned relatives; AnyDesk and TeamViewer; UPI and QR requests), states the facts above, and tells the model to **score conservatively for ordinary conversation**. A server-side filter replaces any reassuring wording ("safe", "genuine", "legit") so the never-say-safe rule holds even if the model slips.

---

## Scenarios

**A. Digital-arrest video call**

| Caller says | Signals | User sees |
|---|---|---|
| "Inspector Sharma, Mumbai Cyber Crime. A parcel with drugs in your name." | Script: authority, threat | Caution |
| "You are under digital arrest. Do not disconnect. Do not tell your family." | Script: secrecy. Video: staged backdrop, if visible | Caution, with the top reason |
| "Transfer two lakh forty thousand rupees to the RBI verification account." | Script: money, urgency, confirmed on 2 chunks | **HANG UP NOW**, family alerted on tap |

**B. Cloned family voice**

| Caller says | Signals | User sees |
|---|---|---|
| "Papa, I had an accident. Send fifty thousand rupees. Do not tell Mummy." | Script: family emergency, money, secrecy. Aletheia: AI voice. Eidos: no match, if enrolled | **HANG UP NOW** plus "This voice may be a fake AI copy. Hang up and call {name} on their saved number." |

**C. Normal call (control)**

| Caller says | Signals | User sees |
|---|---|---|
| A real person chatting about everyday things | No tactics, script score about 0, Aletheia reads the voice as human | "Listening for scam signs". Never red, never "safe". |

**Why the control is a real human voice.** Kavach has a real AI-voice detector. Every text-to-speech sample *is* an AI voice, so the detector is right to flag it, and an AI-voiced control would prove nothing about false alarms. The control sample (`normal-call-human`) is a real person's voice. In the shipped pipeline Aletheia scores it about 0.1 to 0.2, far below the 0.6 threshold, and the verdict stays at "listening".

**AI voice, harmless script (extra sample).** The AI-generated dinner call shows the fusion rule from the other side: the voice check alone raises **Caution**, but with no scam script behind it the verdict can never reach **Scam**. One signal is a warning. A full alarm needs two to agree.

---

## Built for elderly users

- **Huge type and one action per screen.** Guard and verdict screens use 24 px body text and headlines up to 88 px.
- **Spoken warnings** with `speechSynthesis` (an en-IN voice when available, slower pace) plus a beep.
- **Plain English, no jargon.** "Fake AI voice", not "deepfake". "Scam script", not "social-engineering pattern".
- **Never says "safe".** Rule enforced in the prompt, in a server-side filter, and in the UI copy.
- **Always points to official help:** hang up, call back on a saved number, helpline **1930**, **cybercrime.gov.in**.
- **Keyboard and screen-reader friendly:** focus ring, `alertdialog` with focus trap, live regions, labelled tables.

## Design

The design direction is **"the case file"**: a public-safety notice crossed with an investigative newspaper, with a noir detective hero. The signature is the **annotated transcript**: real scam lines set in type, with the manipulative phrases underlined in red and labelled in the margin like an investigator's notes ("AUTHORITY: says they are police or an official"). It runs through the landing page, the live guard and the results.

- Type: Newsreader (headlines), IBM Plex Sans (body), IBM Plex Mono (labels), through `next/font`. Warm manila paper, ink, alarm red, deep navy.
- Hand-built SVG line art only: a night skyline with a detective under a street lamp, a magnifier over a fingerprint, pinned "exhibit" cards joined by a red thread, a round KAVACH verdict stamp, and a caution-tape strip.
- Motion with meaning: the example call types itself in line by line, underlines draw in, the stamp slams down, the thread draws on scroll. All of it is switched off under `prefers-reduced-motion`.
- No UI kit, no stock illustrations, no emoji. Layout measured free of horizontal scroll on every page at 320 and 375 px, and on the landing and check pages up to 1440 px.

---

## Engineering quality

- **Pure, tested core.** Fusion, smoothing, WAV encoding and downsampling, validators, the Detectif adapter (every error code path), ntfy header building, the report builder, the throttle rule and the health checks are all unit tested (56 tests).
- **Resilience.** Every external call has an `AbortController` timeout (Gemini 20 s, Detectif 15 s, ntfy 8 s, health 10 s), try/catch, and a typed result. The Detectif adapter never throws into the guard loop and follows a documented error map (no speech, out of credits, bad key, not found, busy, server error).
- **Server-side validation.** WAV and JPEG magic bytes, size limits (audio 1.5 MB, frame 500 KB), topic and speaker-id patterns, context length. ntfy header injection is stripped.
- **Rate limiting** per client on every API route (for example 90 per minute for `/api/analyze`, 5 per minute for alerts).
- **Secrets.** All keys stay server-side, are never logged, and are git-ignored. `.env.example` documents them. `/status` reports presence, never values.
- **Typed end to end.** TypeScript strict mode, shared types for requests and responses, JSDoc on exported functions.
- **Observability.** `/status` and `npm run check` verify a deployment in seconds.
- **Clean history.** Small, meaningful commits.

---

## Try it in 30 seconds

1. Open **`/check`** and press **Run** on "Fake police call". Real audio goes through the real pipeline, 10 seconds at a time, and the verdict animates as it would on a live call.
2. Run **"Normal call (real human voice, control)"** to see it stay calm.
3. Live: open a Google Meet or WhatsApp Web tab (or play a sample in a tab), open **`/guard`**, press **Guard my call**, choose that tab, and turn on **Share tab audio** (Chrome or Edge on a computer).
4. Optional: **`/setup`** to add a family contact (ntfy) and a family voice, then **`/status`** to see every service check pass.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev                  # http://localhost:3000
npm run samples              # optional: regenerate public/samples/*.wav with Gemini TTS (needs .env)
```

### Environment variables

| Name | Purpose |
|---|---|
| `GEMINI_API_KEY` | Gemini analysis and TTS (server only) |
| `GEMINI_MODEL` | Analysis model, default `gemini-2.5-flash` |
| `GEMINI_TTS_MODEL` | Sample generation, default `gemini-2.5-flash-preview-tts` |
| `DETECTIF_API_KEY` | Detectif Aletheia and Eidos (server only) |
| `DETECTIF_BASE_URL` | Default `https://platform.detectif.ai` |

### Tests and checks

```bash
npm test         # 56 unit tests: fusion, smoothing, WAV, validators, Detectif, ntfy, report, throttle, health, advice
npm run lint
npm run build
npm run check -- https://YOUR-VERCEL-URL.vercel.app   # smoke test: every page and sample loads, then /api/health
```

### Screenshots

**The landing page.** A noir detective hero, with a scripted example call annotated the way Kavach annotates a real one.

![Landing hero: night skyline, detective under a street lamp, annotated example call and round verdict stamp](docs/01-landing-hero.png)

**A real result from `/check`.** The "Fake police call" sample, run through the live pipeline: the timeline strip goes from Caution to Scam, the transcript is annotated with the tactics heard, the claimed identity and the demand are extracted, and the signal ledger shows which checks ran (video is correctly shown as unavailable because an audio file has no picture).

![Check a recording: SCAM verdict stamp, caution-to-scam timeline, annotated transcript and signal ledger](docs/02-check-scam-verdict.png)

**The alarm screen.** What a frightened user sees when a scam is confirmed: one instruction, one reason, one fact, and one button to alert family. (This is the same `TakeoverContent` component the live guard uses, shown inert on the landing page.)

![The red HANG UP NOW alarm screen with an Alert button](docs/03-guard-takeover.png)

**The pipeline.** Call tab to 10-second chunks, three parallel checks, fusion, a verdict confirmed over two chunks, then a spoken warning, a family alarm and the 1930 report.

![Architecture diagram: call tab, chunks, Gemini, Aletheia and Eidos, fusion, verdict, alarms](docs/05-pipeline.png)

**Live system status.** Every service check run against the deployed keys, all passing, with no key values shown.

![System status page showing All checks pass](docs/04-status-all-pass.png)

---|---|
| ![Landing hero](docs/01-landing-hero.png) | ![Check a recording, scam verdict](docs/02-check-scam-verdict.png) |
| ![Guard, red takeover](docs/03-guard-takeover.png) | ![Status, all checks pass](docs/04-status-all-pass.png) |

---

## Project structure

```
app/            pages: /, /guard, /check, /setup, /status, /how-it-works
                API routes: analyze, enroll, alert, alert/test, health
components/     AnnotatedTranscript, SignalLedger, VerdictStamp, ScamTakeover, StatusRing, LevelMeter, ...
components/art/ NoirScene, Magnifier, Fingerprint, EvidenceThread (hand-built SVG)
hooks/          useCallGuard (state machine), useSettings
lib/            fusion, smoothing, wav, gemini, prompts, detectif, throttle, advice, report, ntfy, health, validate, rateLimit
lib/audio/      capture (AudioWorklet), decodeFile, record
lib/client/     analyze (browser to API)
scripts/        make-samples.ts and sample-scripts.ts (Gemini TTS), check.ts (smoke test)
public/         pcm-worklet.js, samples/*.wav (AI-generated, plus one real human control)
docs/           README-screenshots.md
```

## Honest limits

- Detection quality depends on audio quality. Detectif is most reliable with 10 seconds or more of speech and works best on English and Hindi. Phone-quality audio is harder.
- Tab and system audio capture works in desktop Chrome and Edge. System-wide audio capture works on Windows.
- Gemini calls on speech chunks take several seconds, so an alert arrives roughly 10 to 20 seconds into a scam, not instantly.
- The voice checks use paid third-party credits, so they are throttled.
- Kavach warns and alerts. It cannot hang up a call or block a payment.
- Audio chunks pass through the server to Google Gemini (and Detectif when a voice check runs). Kavach itself stores no recordings and keeps no database.

## What's next

- **Kavach Guardian Line:** merge an AI number into any normal phone call (three-way conference) through Exotel, using Detectif's live call streams, so feature phones are protected too.
- Native Android companion with on-device detection and one-tap hang-up.
- WhatsApp voice-note check from the Android share sheet.
- Hindi and regional-language interface, and a family dashboard with alert history.
- Shared scam-number intelligence, reported to 1930 and cybercrime.gov.in.
