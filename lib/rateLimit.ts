/** Tiny in-memory sliding-window limiter. Per server instance only, which is enough for a demo. */
const hits = new Map<string, number[]>();

/** Returns true if the call is allowed, false if the key exceeded `limit` in `windowMs`. */
export function allow(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

/** Best-effort client address from proxy headers. */
export function clientKey(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
