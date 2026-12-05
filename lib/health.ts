/**
 * Health checks for the deployed app. Each check reports pass, warn or fail with a short plain detail.
 * Key values are never included in any output.
 */
export type CheckStatus = "pass" | "warn" | "fail";

export interface HealthCheck {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  ms: number;
}

export interface HealthReport {
  ok: boolean;
  checkedAt: string;
  checks: HealthCheck[];
}

type Fetcher = typeof fetch;
const TIMEOUT_MS = 10000;

async function timed(id: string, label: string, run: () => Promise<{ status: CheckStatus; detail: string }>): Promise<HealthCheck> {
  const started = Date.now();
  try {
    const { status, detail } = await run();
    return { id, label, status, detail, ms: Date.now() - started };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return { id, label, status: "fail", detail: aborted ? "Timed out" : "Could not connect", ms: Date.now() - started };
  }
}

async function get(fetcher: Fetcher, url: string, headers: Record<string, string> = {}, init: RequestInit = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetcher(url, { ...init, headers: { ...headers, ...(init.headers as Record<string, string>) }, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Environment variables are present (names only, never values). */
export function checkEnv(env: Record<string, string | undefined> = process.env): HealthCheck {
  const required = ["GEMINI_API_KEY", "DETECTIF_API_KEY"];
  const optional = ["GEMINI_MODEL", "GEMINI_TTS_MODEL", "DETECTIF_BASE_URL"];
  const missing = required.filter((k) => !env[k]);
  const defaults = optional.filter((k) => !env[k]);
  if (missing.length) return { id: "env", label: "Environment variables", status: "fail", detail: `Missing: ${missing.join(", ")}`, ms: 0 };
  return {
    id: "env",
    label: "Environment variables",
    status: defaults.length ? "warn" : "pass",
    detail: defaults.length ? `Keys set. Using defaults for: ${defaults.join(", ")}` : "All set",
    ms: 0,
  };
}

/** One tiny real Gemini call with the configured analysis model. */
export function checkGemini(fetcher: Fetcher = fetch): Promise<HealthCheck> {
  return timed("gemini", "Gemini analysis", async () => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return { status: "fail", detail: "No key" };
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const res = await get(
      fetcher,
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      { "x-goog-api-key": key, "content-type": "application/json" },
      { method: "POST", body: JSON.stringify({ contents: [{ parts: [{ text: "Reply with the single word OK." }] }], generationConfig: { maxOutputTokens: 200 } }) },
    );
    if (res.ok) return { status: "pass", detail: `Model ${model} answered` };
    if (res.status === 404) return { status: "fail", detail: `Model ${model} not found. Change GEMINI_MODEL` };
    if (res.status === 429) return { status: "fail", detail: "Quota exceeded" };
    return { status: "fail", detail: `HTTP ${res.status}` };
  });
}

/** The TTS model used by `npm run samples` exists (metadata request, no audio generated). */
export function checkGeminiTts(fetcher: Fetcher = fetch): Promise<HealthCheck> {
  return timed("gemini-tts", "Gemini TTS model", async () => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return { status: "fail", detail: "No key" };
    const model = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";
    const res = await get(fetcher, `https://generativelanguage.googleapis.com/v1beta/models/${model}`, { "x-goog-api-key": key });
    return res.ok ? { status: "pass", detail: `Model ${model} available` } : { status: "warn", detail: `Model ${model} not found (only needed to regenerate samples)` };
  });
}

/** Detectif key works and has credits (reads the credits balance). */
export function checkDetectif(fetcher: Fetcher = fetch): Promise<HealthCheck> {
  return timed("detectif", "Detectif voice checks", async () => {
    const key = process.env.DETECTIF_API_KEY;
    if (!key) return { status: "fail", detail: "No key" };
    const base = (process.env.DETECTIF_BASE_URL || "https://platform.detectif.ai").replace(/\/$/, "");
    const res = await get(fetcher, `${base}/v1/credits`, { Authorization: `Bearer ${key}` });
    if (res.status === 401) return { status: "fail", detail: "Key rejected" };
    if (res.status === 403) return { status: "warn", detail: "Key accepted but cannot read credits (scope)" };
    if (!res.ok) return { status: "fail", detail: `HTTP ${res.status}` };
    const body = (await res.json().catch(() => ({}))) as { available?: number };
    if (typeof body.available === "number") {
      return body.available > 0
        ? { status: body.available < 20 ? "warn" : "pass", detail: `${body.available} credits available` }
        : { status: "fail", detail: "Out of credits" };
    }
    return { status: "pass", detail: "Key accepted" };
  });
}

/** ntfy.sh is reachable. */
export function checkNtfy(fetcher: Fetcher = fetch): Promise<HealthCheck> {
  return timed("ntfy", "ntfy alarms", async () => {
    const res = await get(fetcher, "https://ntfy.sh/v1/health");
    if (!res.ok) return { status: "fail", detail: `HTTP ${res.status}` };
    const body = (await res.json().catch(() => ({}))) as { healthy?: boolean };
    return body.healthy ? { status: "pass", detail: "ntfy.sh is healthy" } : { status: "fail", detail: "ntfy.sh reports a problem" };
  });
}

/** Run every check in parallel. `ok` is false if any check failed (warnings are fine). */
export async function runHealthChecks(fetcher: Fetcher = fetch): Promise<HealthReport> {
  const checks = [checkEnv(), ...(await Promise.all([checkGemini(fetcher), checkGeminiTts(fetcher), checkDetectif(fetcher), checkNtfy(fetcher)]))];
  return { ok: checks.every((c) => c.status !== "fail"), checkedAt: new Date().toISOString(), checks };
}
