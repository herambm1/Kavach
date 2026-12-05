import { NextResponse } from "next/server";
import { allow, clientKey } from "@/lib/rateLimit";
import { sendNtfy } from "@/lib/ntfy";
import { isValidTopic } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 30;

/** POST /api/alert: push a loud alarm to the family contact's phone through ntfy. */
export async function POST(request: Request) {
  if (!allow(`alert:${clientKey(request.headers)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many alerts. Please wait a minute." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isValidTopic(body.topic)) {
    return NextResponse.json({ error: "The alert code is not valid. Check Family setup." }, { status: 400 });
  }
  const ok = await sendNtfy({
    topic: body.topic,
    userLabel: String(body.userLabel ?? ""),
    userPhone: String(body.userPhone ?? ""),
    message: String(body.summary ?? "").slice(0, 500) || "Kavach detected scam signs on a live call.",
    test: false,
  });
  return ok
    ? NextResponse.json({ sent: true })
    : NextResponse.json({ error: "The alert could not be sent. Please call them directly." }, { status: 502 });
}
