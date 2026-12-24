import { NextResponse } from "next/server";
import { parseEnquiry } from "@/lib/enquiry";
import { isMailConfigured, sendEnquiry } from "@/lib/mail";

export const runtime = "nodejs";
export const maxDuration = 60;

// Simple brake on repeated sends. Kept in memory, so it is per server instance.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  for (const [key, times] of recent) if (now - times[times.length - 1] > WINDOW_MS) recent.delete(key);
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

/** Browsers always send Origin on a POST; it has to be this site. */
function sameSite(req: Request) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(req.headers.get("origin") ?? "").host === host;
  } catch {
    return false;
  }
}

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (!sameSite(req)) return fail("forbidden", 403);

  const body: unknown = await req.json().catch(() => null);
  // Hidden field that people never see; bots fill it in. Pretend it worked.
  if (body && typeof body === "object" && (body as { website?: unknown }).website) {
    return NextResponse.json({ ok: true, confirmed: true });
  }

  const enquiry = parseEnquiry(body);
  if (!enquiry) return fail("invalid", 400);

  if (!isMailConfigured()) {
    console.error("Enquiry not sent: SMTP_HOST, SMTP_USER and SMTP_PASS must be set (see .env.example).");
    return fail("unavailable", 503);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return fail("rate", 429);

  try {
    const { confirmed } = await sendEnquiry(enquiry);
    return NextResponse.json({ ok: true, confirmed });
  } catch (err) {
    console.error("Enquiry email failed:", err instanceof Error ? err.message : err);
    return fail("send", 502);
  }
}
