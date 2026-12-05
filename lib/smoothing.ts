import type { Level } from "./types";

/** State carried between chunks so one noisy chunk cannot raise a full alarm. */
export interface SmoothingState {
  /** Raw level of the previous analysed chunk. */
  previousRaw: Level | null;
  /** Once true, the final level stays "scam" until the user dismisses it. */
  latched: boolean;
  /** Level to show the user. */
  level: Level;
}

export const initialSmoothing: SmoothingState = { previousRaw: null, latched: false, level: "listening" };

/**
 * Feed one analysed chunk. A final "scam" needs two consecutive raw "scam" chunks,
 * or a single chunk with at least three fired signals. A first raw "scam" is shown as
 * a warning. Warnings show immediately. Muted or silent chunks must not be passed in.
 */
export function applyChunk(state: SmoothingState, raw: Level, firedCount: number): SmoothingState {
  if (state.latched) return { ...state, previousRaw: raw };
  const confirmed = raw === "scam" && (state.previousRaw === "scam" || firedCount >= 3);
  if (confirmed) return { previousRaw: raw, latched: true, level: "scam" };
  const level: Level = raw === "scam" ? "warning" : raw;
  return { previousRaw: raw, latched: false, level };
}

/** The user dismissed the scam screen: clear the latch and start again. */
export function dismiss(): SmoothingState {
  return { ...initialSmoothing };
}
