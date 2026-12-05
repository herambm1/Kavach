import { NextResponse } from "next/server";
import { allow, clientKey } from "@/lib/rateLimit";
import { sendNtfy } from "@/lib/ntfy";
import { isValidTopic } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 30;

/** POST /api/alert/test: send a clearly labelled test alarm so setup can be checked. */
export async function POST(request: Request) {
  if (!allow(`alert-test:${clientKey(request.headers)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many tests. Please wait a minute." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isValidTopic(body.topic)) {
    return NextResponse.json({ error: "The alert code is not valid." }, { status: 400 });
  }
  const ok = await sendNtfy({
    topic: body.topic,
    userLabel: String(body.userLabel ?? ""),
    userPhone: String(body.userPhone ?? ""),
    message: "Kavach test alarm. Setup works.",
    test: true,
  });
  return ok
    ? NextResponse.json({ sent: true })
    : NextResponse.json({ error: "The test alarm could not be sent." }, { status: 502 });
}
