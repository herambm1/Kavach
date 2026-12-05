import { NextResponse } from "next/server";
import { runHealthChecks, type HealthReport } from "@/lib/health";
import { allow, clientKey } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

/** Results are cached briefly so a refreshing page cannot burn API quota. */
const CACHE_MS = 20_000;
let cache: { at: number; report: HealthReport } | null = null;

/** GET /api/health: checks keys, models and third-party services. Status 200 if healthy, 503 if not. */
export async function GET(request: Request) {
  if (!allow(`health:${clientKey(request.headers)}`, 12, 60_000)) {
    return NextResponse.json({ error: "Too many checks. Please wait a minute." }, { status: 429 });
  }
  const fresh = new URL(request.url).searchParams.get("fresh") === "1";
  if (!cache || fresh || Date.now() - cache.at > CACHE_MS) {
    cache = { at: Date.now(), report: await runHealthChecks() };
  }
  return NextResponse.json(cache.report, { status: cache.report.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
