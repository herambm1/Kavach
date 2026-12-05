/** Typed localStorage wrapper. Every access is guarded: storage can be blocked or full. */
export interface Settings {
  contactName: string;
  ntfyTopic: string;
  userLabel: string;
  userPhone: string;
  enrolled: { label: string; speakerId: string }[];
}

export const SETTINGS_KEY = "kavach.settings.v1";
export const SETTINGS_EVENT = "kavach-settings-changed";

export const DEFAULT_SETTINGS: Settings = { contactName: "", ntfyTopic: "", userLabel: "", userPhone: "", enrolled: [] };

/** Parse a stored JSON string into settings, falling back to defaults on any problem. */
export function parseSettings(raw: string | null): Settings {
  try {
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** Read saved settings from this browser. */
export function loadSettings(): Settings {
  try {
    return parseSettings(window.localStorage.getItem(SETTINGS_KEY));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** Save settings and notify listeners. Returns false when the browser refused. */
export function saveSettings(settings: Settings): boolean {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event(SETTINGS_EVENT));
    return true;
  } catch {
    return false;
  }
}

/** Make a random ntfy topic that is hard to guess. */
export function randomId(prefix: string, length = 10): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return prefix + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
