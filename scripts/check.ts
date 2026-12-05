/**
 * `npm run check [url]`: smoke test for a running or deployed Kavach.
 * Checks that every page and sample file loads, then runs /api/health. Exits 1 on any failure.
 * Default URL is http://localhost:3000, or set BASE_URL.
 */
import type { HealthReport } from "../lib/health";

const base = (process.argv[2] || process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const PAGES = ["/", "/guard", "/check", "/setup", "/how-it-works", "/status"];
const FILES = ["/pcm-worklet.js", "/samples/digital-arrest.wav", "/samples/cloned-son.wav", "/samples/normal-call-human.wav", "/samples/normal-call.wav"];

let failed = 0;
const line = (status: "PASS" | "WARN" | "FAIL", name: string, detail = "") => {
  if (status === "FAIL") failed++;
  console.log(`${status.padEnd(4)}  ${name.padEnd(34)} ${detail}`);
};

async function main() {
  console.log(`Kavach check against ${base}\n`);
  for (const path of [...PAGES, ...FILES]) {
    try {
      const res = await fetch(base + path);
      if (res.ok) line("PASS", path, String(res.status));
      else line("FAIL", path, `HTTP ${res.status}`);
    } catch {
      line("FAIL", path, "could not connect");
    }
  }
  try {
    const res = await fetch(`${base}/api/health?fresh=1`);
    const report = (await res.json()) as HealthReport;
    for (const c of report.checks) line(c.status.toUpperCase() as "PASS" | "WARN" | "FAIL", `health: ${c.label}`, `${c.detail} (${c.ms} ms)`);
  } catch {
    line("FAIL", "/api/health", "could not read the report");
  }
  console.log(failed === 0 ? "\nAll required checks passed." : `\n${failed} check(s) failed.`);
  process.exit(failed === 0 ? 0 : 1);
}

void main();
