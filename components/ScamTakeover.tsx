"use client";

import { useEffect, useRef } from "react";
import { Button } from "./Button";

interface Props {
  reason: string;
  contactName: string;
  busy: boolean;
  onAlert: () => void;
  onDismiss: () => void;
}

/**
 * Full-screen red takeover. Cuts in instantly (no fade). Focus is trapped inside as an alert dialog.
 */
export function ScamTakeover({ reason, contactName, busy, onAlert, onDismiss }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const focusables = () => Array.from(root.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={root}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="takeover-title"
      aria-describedby="takeover-reason"
      className="fixed inset-0 z-50 overflow-y-auto bg-signal text-paper"
    >
      <div className="mx-auto flex min-h-full max-w-[900px] flex-col justify-center gap-8 px-6 py-12">
        <p className="label-mono">SCAM SIGNS CONFIRMED</p>
        <h1 id="takeover-title" className="font-display text-[56px] font-semibold uppercase leading-[0.95] sm:text-[88px]">
          Hang up now
        </h1>
        <p id="takeover-reason" className="text-[24px] leading-[34px]">
          {reason || "This call has several signs of a scam."}
        </p>
        <p className="border-t border-paper/50 pt-4 text-[24px] leading-[34px]">
          Real police never arrest anyone on a video call.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {contactName ? (
            <Button variant="paper" size="lg" onClick={onAlert} disabled={busy}>
              {busy ? "Sending alert" : `Alert ${contactName}`}
            </Button>
          ) : (
            <a href="tel:1930" onClick={onAlert} className="inline-flex h-[72px] items-center justify-center rounded-control bg-paper px-6 text-[24px] font-semibold text-signal">
              Call 1930 now
            </a>
          )}
          <button onClick={onDismiss} className="h-14 px-2 text-left text-[19px] underline underline-offset-4">
            I&apos;m sure it&apos;s fine
          </button>
        </div>
      </div>
    </div>
  );
}
