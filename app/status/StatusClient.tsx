"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { CaseHeader } from "@/components/CaseHeader";
import type { HealthReport } from "@/lib/health";

const WORD = { pass: "PASS", warn: "WARN", fail: "FAIL" } as const;
const COLOR = { pass: "text-confirm", warn: "text-caution", fail: "text-signal" } as const;

/** Live system status: runs the real health checks against the deployed keys and services. */
export function StatusClient() {
  const [report, setReport] = useState<HealthReport | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (fresh: boolean) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/health${fresh ? "?fresh=1" : ""}`, { cache: "no-store" });
      const body = (await res.json()) as HealthReport & { error?: string };
      if (body.checks) setReport(body);
      else setError(body.error ?? "The status check could not run.");
    } catch {
      setError("The status check could not run.");
    } finally {
      setLoading(false);
    }
  }, []);

  // First load: state is only set inside the promise callbacks, never synchronously in the effect.
  useEffect(() => {
    let live = true;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => res.json() as Promise<HealthReport & { error?: string }>)
      .then((body) => {
        if (!live) return;
        if (body.checks) setReport(body);
        else setError(body.error ?? "The status check could not run.");
      })
      .catch(() => live && setError("The status check could not run."))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, []);

  const allPass = report?.checks.every((c) => c.status === "pass");

  return (
    <>
      <CaseHeader parts={["SYSTEM STATUS", "LIVE CHECKS", report ? new Date(report.checkedAt).toLocaleTimeString("en-GB") : "RUNNING"]} />
      <h1 className="mt-6 font-display text-[48px] font-semibold leading-[52px]">System status</h1>
      <p className="mt-4 max-w-[64ch] text-ink-2">
        These checks call the real services with the keys this deployment is using. No key values are shown.
      </p>

      <p
        role="status"
        className={`mt-8 border-y border-ink py-4 font-display text-[32px] font-semibold leading-[38px] ${
          loading ? "text-ink-2" : report?.ok ? "text-confirm" : "text-signal"
        }`}
      >
        {loading ? "Checking" : report ? (report.ok ? (allPass ? "All checks pass" : "Working, with warnings") : "Something is not working") : "No result"}
      </p>
      {error && <p role="alert" className="mt-4 text-signal">{error}</p>}

      {report && (
        <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Result of each check</caption>
          <thead>
            <tr className="label-mono border-b border-ink text-ink-2">
              <th scope="col" className="py-2 pr-4 font-medium">Check</th>
              <th scope="col" className="py-2 pr-4 font-medium">Result</th>
              <th scope="col" className="py-2 pr-4 font-medium">Detail</th>
              <th scope="col" className="hidden py-2 text-right font-medium sm:table-cell">Time</th>
            </tr>
          </thead>
          <tbody>
            {report.checks.map((c) => (
              <tr key={c.id} className="border-b border-rule align-top">
                <th scope="row" className="py-3 pr-4 font-medium">{c.label}</th>
                <td className={`label-mono py-3 pr-4 font-medium ${COLOR[c.status]}`}>{WORD[c.status]}</td>
                <td className="min-w-0 break-words py-3 pr-4 text-ink-2">{c.detail}</td>
                <td className="label-mono hidden py-3 text-right text-ink-2 sm:table-cell">{c.ms} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
      <Button variant="secondary" className="mt-8" onClick={() => void load(true)} disabled={loading}>
        Run the checks again
      </Button>
    </>
  );
}
