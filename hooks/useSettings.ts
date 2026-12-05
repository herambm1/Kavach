"use client";

import { useMemo, useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, parseSettings, SETTINGS_EVENT, SETTINGS_KEY, type Settings } from "@/lib/storage";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(SETTINGS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SETTINGS_EVENT, onChange);
  };
}

function snapshot(): string | null {
  try {
    return window.localStorage.getItem(SETTINGS_KEY);
  } catch {
    return null;
  }
}

/** Saved settings, kept in sync with localStorage. Returns defaults on the server and first paint. */
export function useSettings(): Settings {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => (raw ? parseSettings(raw) : DEFAULT_SETTINGS), [raw]);
}
