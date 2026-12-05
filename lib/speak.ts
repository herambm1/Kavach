/**
 * Spoken warnings and the alarm beep. While we speak (and for 1 s after), `isOwnAudioPlaying()`
 * is true so the capture loop can discard chunks that would contain our own voice.
 */
let speakingUntil = 0;
const TAIL_MS = 1000;

/** True while Kavach itself is making sound, plus a 1 s tail. */
export function isOwnAudioPlaying(now = Date.now()): boolean {
  return now < speakingUntil;
}

function holdFor(ms: number) {
  speakingUntil = Math.max(speakingUntil, Date.now() + ms + TAIL_MS);
}

/** Speak a sentence aloud, preferring an en-IN voice, at a calm pace. */
export function speak(text: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  utterance.voice = voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en")) ?? null;
  utterance.rate = 0.9;
  // Estimate duration as a safety net in case onend never fires.
  holdFor(Math.max(2000, text.length * 90));
  utterance.onstart = () => {
    speakingUntil = Number.MAX_SAFE_INTEGER;
  };
  const release = () => {
    speakingUntil = Date.now() + TAIL_MS;
  };
  utterance.onend = release;
  utterance.onerror = release;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

/** Stop any speech immediately. */
export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  speakingUntil = Date.now() + TAIL_MS;
}

/** Three short beeps through WebAudio. */
export function beep(): void {
  if (typeof window === "undefined") return;
  try {
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    gain.connect(ctx.destination);
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      osc.frequency.value = 880;
      osc.connect(gain);
      osc.start(ctx.currentTime + i * 0.35);
      osc.stop(ctx.currentTime + i * 0.35 + 0.2);
    }
    holdFor(1100);
    setTimeout(() => void ctx.close(), 1500);
  } catch {
    /* audio blocked by the browser: the visual alarm still shows */
  }
}
