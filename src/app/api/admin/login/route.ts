import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import {
  SESSION_COOKIE,
  createSessionToken,
  ensureAdminSeed,
  sessionCookieOptions,
  verifyPassword,
} from "@/server/auth";
import { clientIp, isLimited, maybeSweep, rateLimit } from "@/server/ratelimit";

export const dynamic = "force-dynamic";

const GLOBAL_FAIL_KEY = "login:failures:global";

export async function POST(req: NextRequest) {
  maybeSweep();
  const ip = clientIp(req.headers);
  // Per-IP limit deters casual brute force. Because the IP is derived from a
  // spoofable header, we ALSO keep a global failed-attempt backstop that an
  // attacker cannot reset by rotating that header.
  const rl = rateLimit(`login:${ip}`, 6, 5 * 60_000);
  if (!rl.ok || isLimited(GLOBAL_FAIL_KEY)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  ensureAdminSeed();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Password required" }, { status: 400 });
  }

  if (!verifyPassword(parsed.data.password)) {
    // Count failures globally (max 30 per 15 min) so header spoofing can't
    // grant unlimited guesses against the admin password.
    rateLimit(GLOBAL_FAIL_KEY, 30, 15 * 60_000);
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const token = await createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
}
