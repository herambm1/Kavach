export interface NtfyAlert {
  topic: string;
  userLabel: string;
  userPhone: string;
  message: string;
  test: boolean;
}

/** HTTP headers must be plain ASCII; strip anything else and control characters. */
export function headerSafe(text: string, max = 60): string {
  return text.replace(/[^\x20-\x7e]/g, "").replace(/[,;]/g, " ").trim().slice(0, max);
}

/** Keep only digits and a leading plus so the value is safe inside a tel: link. */
export function telSafe(phone: string): string {
  return phone.replace(/[^\d+]/g, "").slice(0, 16);
}

/** Build the ntfy request headers for an alert. Exported for tests. */
export function buildHeaders({ userLabel, userPhone, test }: Pick<NtfyAlert, "userLabel" | "userPhone" | "test">): Record<string, string> {
  const who = headerSafe(userLabel) || "Your family member";
  const phone = telSafe(userPhone);
  const actions = ["view, Call 1930, tel:1930"];
  if (phone) actions.push(`view, Call ${who}, tel:${phone}`);
  return {
    Title: test ? "Kavach test alarm" : `SCAM ALERT: ${who} may be on a scam call`,
    Priority: test ? "3" : "5",
    Tags: test ? "white_check_mark" : "rotating_light,sos",
    Actions: actions.join("; "),
  };
}

/** Send a push through ntfy.sh. Returns true on success. Never throws. */
export async function sendNtfy(alert: NtfyAlert): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`https://ntfy.sh/${alert.topic}`, {
      method: "POST",
      headers: buildHeaders(alert),
      body: alert.message,
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
