# Kavach

**Spot it. Stop it. Before it costs anything.**

**Live app:** <!-- TODO: paste your Vercel URL -->`https://YOUR-VERCEL-URL.vercel.app`

[![System status](https://img.shields.io/badge/system-status-13315C)](https://YOUR-VERCEL-URL.vercel.app/status) <!-- TODO: same URL + /status -->

Kavach joins your video or voice call as a silent guardian. It listens in real time, catches scam scripts, AI-cloned voices and staged "police" video, tells you to hang up before any money moves, and rings your family's phone.

Built for PromptWars x Quad Bengaluru, theme **Fraud Shield: Fighting AI-Powered Scams**, stage 02, **The Hook**.

## Screenshots

<!-- TODO: capture these four (see docs/README-screenshots.md), save them in docs/, and they will show here. -->

| | |
|---|---|
| ![Landing hero](docs/01-landing-hero.png) | ![Check a recording, scam verdict](docs/02-check-scam-verdict.png) |
| ![Guard, red takeover](docs/03-guard-takeover.png) | ![Status, all checks pass](docs/04-status-all-pass.png) |

## The problem

In the hook stage a scammer builds trust and panic in minutes: an official-sounding name ("Inspector, Mumbai Cyber Crime"), a threat ("digital arrest"), a deadline, a demand for secrecy ("do not tell your family"), then money. AI makes it worse: cloned voices of relatives and staged police video calls. The people most at risk are elderly parents, first-time smartphone users, students and job seekers, who are scared and rushed mid-call.

Real police, courts and banks never arrest anyone or ask for money or an OTP on a call. "Digital arrest" does not exist in Indian law.

## What Kavach does

- **Detects the scam script.** Gemini listens to the audio (Hindi, Hinglish or English), translates it, and flags tactics: authority, threats, urgency, secrecy, money, OTP, remote-access apps, family emergency.
- **Detects fake AI voices and suspicious video.** Detectif Aletheia scores whether a voice is machine-generated. Gemini vision reads one frame for staged backdrops, flashed IDs and unnaturally still faces.
- **Verifies a family voice.** Save a relative's voice once; Detectif Eidos reports when a caller claiming to be them does not match.
- **Stops and alerts before money moves.** A full-screen "HANG UP NOW", a spoken warning, a loud push alarm on the family phone (ntfy), a one-tap path to helpline 1930 and cybercrime.gov.in, and a copyable case report.

Kavach does not end calls itself. A browser cannot hang up another app's call; the user does that.

## How it works

```mermaid
flowchart LR
  A[Call tab or screen audio] --> B[10 s chunks, 16 kHz WAV]
  B --> C[Gemini: words, tactics, video frame]
  B --> D[Detectif Aletheia: AI voice, 20 s window]
  B --> E[Detectif Eidos: family voice match]
  C --> F[Multi-signal fusion]
  D --> F
  E --> F
  F --> G[Verdict, confirmed over 2 chunks]
  G --> H[Spoken warning]
  G --> I[Family alarm via ntfy]
  G --> J[1930 and cybercrime report]
```

The three checks run in parallel (`Promise.allSettled`). If one fails or times out, the UI shows it as unavailable and the others carry on.

## Scenarios

**A. Digital-arrest video call**

| Caller says | Signals | User sees |
|---|---|---|
| "Inspector Sharma, Mumbai Cyber Crime. A parcel with drugs in your name." | Script: authority, threat | Caution |
| "You are under digital arrest. Do not disconnect. Do not tell your family." | Script: secrecy; video: staged backdrop if visible | Caution, with the top reason |
| "Transfer two lakh forty thousand rupees to the RBI verification account." | Script: money, urgency (confirmed on 2 chunks) | **HANG UP NOW**, family alerted on tap |

**B. Cloned family voice**

| Caller says | Signals | User sees |
|---|---|---|
| "Papa, I had an accident. Send fifty thousand rupees. Do not tell Mummy." | Script: family emergency, money, secrecy; Aletheia: AI voice; Eidos: no match (if enrolled) | **HANG UP NOW** with "This voice may be a fake AI copy. Hang up and call {name} on their saved number." |

**C. Normal call (control)**

| Caller says | Signals | User sees |
|---|---|---|
| A real person chatting about everyday things | No tactics, script score about 0, Aletheia reads the voice as human | "Listening for scam signs". Never red, never "safe". |

**Why the control uses a real human voice.** Kavach has a real AI-voice detector (Detectif Aletheia). Every sample made with text-to-speech *is* an AI voice, so the detector is right to flag it. A control built from AI voices would therefore prove nothing about false alarms. The control sample (`normal-call-human`) is a recording of a real person's voice having an ordinary chat. In the shipped pipeline Aletheia scores it about 0.1 to 0.2, far below the 0.6 threshold, and the verdict stays at "listening".

**AI voice, harmless script (extra sample).** The AI-generated dinner-plans call (`normal-call`) shows the fusion rule from the other side: the voice check alone raises **Caution** ("This voice may be an AI copy"), but with no scam script behind it the verdict can never reach **Scam**. One signal is a warning; a full alarm needs two to agree.

## Built for elderly users

Huge type (headline 88 px, body 24 px), one action per screen, spoken warnings (`speechSynthesis`, en-IN voice when available), and one-tap buttons. Kavach never says a call is "safe": the best state is "No scam signs found yet."

## Smart, not noisy

Fusion (`lib/fusion.ts`): a **strong** signal is script >= 0.75, AI voice >= 0.8, video >= 0.8 or a family-voice mismatch; **medium** is 0.5 / 0.6 / 0.6. Scam needs two strong, or one strong plus one medium, or script >= 0.9 with a money, OTP or remote-access demand. Smoothing (`lib/smoothing.ts`): a final scam needs two consecutive scam chunks (or three fired signals in one), then it latches until dismissed. While Kavach speaks, chunks are muted so it never analyses its own voice.

## Try it in 30 seconds

1. Open `/check`, choose **Try a sample** ("Fake police call"). Real audio runs through the real pipeline, 10 seconds at a time. Samples: fake police call, cloned son's voice, normal call (real human voice, control), and an AI voice with a harmless script.
2. Live: open a Google Meet or WhatsApp Web tab, open `/guard`, press **Guard my call**, pick that tab and turn on **Share tab audio** (Chrome or Edge on a computer).
3. Optional: `/setup` to add a family contact (ntfy) and a family voice.

## Tech stack and Google technologies

- **Google Gemini** (`@google/genai`, REST for TTS): multimodal audio and vision understanding, structured JSON output, and text-to-speech for the sample recordings.
- **Next.js (App Router), TypeScript strict, Tailwind CSS**, deployed on **Vercel**.
- **Detectif.ai**: Aletheia (deepfake voice detection) and Eidos (speaker verification).
- **ntfy.sh**: push alarms. **Vitest**: unit tests. **lucide-react** is installed but icons are used only where they carry meaning.

## Project structure

```
app/            pages (/, /guard, /check, /setup, /how-it-works, /status) and API routes (analyze, enroll, alert, health)
components/     AnnotatedTranscript, SignalLedger, VerdictStamp, ScamTakeover, StatusRing, ...
hooks/          useCallGuard (state machine), useSettings
lib/            fusion, smoothing, wav, gemini, detectif, prompts, report, ntfy, throttle, validate
lib/audio/      capture (AudioWorklet), decodeFile, record
scripts/        make-samples.ts and sample-scripts.ts (Gemini TTS), check.ts (smoke test)
public/         pcm-worklet.js, samples/*.wav (AI-generated, plus one real human control)
```

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev                  # http://localhost:3000
npm run samples              # optional: regenerate public/samples/*.wav (needs .env)
```

## Environment variables

| Name | Purpose |
|---|---|
| `GEMINI_API_KEY` | Gemini analysis and TTS (server only) |
| `GEMINI_MODEL` | Analysis model, default `gemini-2.5-flash` |
| `GEMINI_TTS_MODEL` | Sample generation, default `gemini-2.5-flash-preview-tts` |
| `DETECTIF_API_KEY` | Detectif Aletheia and Eidos (server only) |
| `DETECTIF_BASE_URL` | Default `https://platform.detectif.ai` |

Keys never reach the browser. `.env*` is git-ignored.

## System health

- `/status` runs live checks (keys present, Gemini answers, TTS model exists, Detectif key and credits, ntfy reachable) and shows PASS, WARN or FAIL. `GET /api/health` returns the same as JSON (HTTP 503 if anything fails). No key values are ever shown.
- `npm run check` smoke-tests a running app: every page and sample file loads, then it calls `/api/health`. It exits with code 1 on failure.

```bash
npm run check                              # against http://localhost:3000
npm run check -- https://YOUR-VERCEL-URL.vercel.app
```

## Tests

```bash
npm test        # fusion, smoothing, WAV encoding, validators, Detectif adapter, ntfy headers, report, throttle, health checks
npm run lint
npm run build
```

## Honest limits

- Detection quality depends on audio quality; Detectif is most reliable with 10 s or more of speech and works best on English and Hindi.
- Tab and system audio capture works in desktop Chrome and Edge. System-wide audio capture works on Windows.
- Gemini calls on speech chunks take several seconds, so alerts arrive about 10 to 20 seconds into a scam, not instantly.
- Kavach warns and alerts. It cannot hang up a call or block money.

## What's next

- **Kavach Guardian Line:** merge an AI number into any normal phone call (three-way conference) through Exotel, using Detectif live call streams, to protect feature phones too.
- Native Android companion with on-device detection and one-tap hang-up.
- WhatsApp voice-note check from the Android share sheet.
- Hindi and regional-language interface; family dashboard with alert history.
- Shared scam-number intelligence reported to 1930 and cybercrime.gov.in.
