import "server-only";
import { cookies, headers } from "next/headers";

/* ------------------------------------------------------------------ */
/*  Client IP                                                         */
/* ------------------------------------------------------------------ */

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return h.get("x-real-ip") ?? "unknown";
}

/* ------------------------------------------------------------------ */
/*  Rate limiting (in-memory sliding window)                          */
/* ------------------------------------------------------------------ */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const WINDOW_MS = 60_000;

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(key: string, limit: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    const fresh = { count: 1, resetAt: now + WINDOW_MS };
    buckets.set(key, fresh);
    return { ok: true, remaining: limit - 1, resetAt: fresh.resetAt };
  }
  bucket.count += 1;
  return { ok: bucket.count <= limit, remaining: Math.max(0, limit - bucket.count), resetAt: bucket.resetAt };
}

/** Returns a 429 Response when the limit is exceeded, otherwise null. */
export async function rateLimitedRequest(limit: number, scope = "api"): Promise<Response | null> {
  const ip = await getClientIp();
  const result = rateLimit(`${scope}:${ip}`, limit);
  if (!result.ok) {
    return new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: {
        "content-type": "application/json",
        "retry-after": String(Math.ceil((result.resetAt - Date.now()) / 1000)),
      },
    });
  }
  return null;
}

/* ------------------------------------------------------------------ */
/*  CSRF — double submit cookie                                       */
/* ------------------------------------------------------------------ */

export const CSRF_COOKIE = "ts_csrf";
export const CSRF_HEADER = "x-csrf-token";

function randomToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Ensure a readable CSRF cookie exists; returns the token to echo in headers. */
export async function ensureCsrf(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CSRF_COOKIE)?.value;
  if (existing && existing.length >= 32) return existing;
  const token = randomToken();
  store.set(CSRF_COOKIE, token, {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return token;
}

/** Returns a 403 Response when the double-submit token is invalid, else null. */
export async function validateCsrf(request: Request): Promise<Response | null> {
  const store = await cookies();
  const cookieToken = store.get(CSRF_COOKIE)?.value;
  const headerToken = request.headers.get(CSRF_HEADER);
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return new Response(JSON.stringify({ error: "Invalid CSRF token" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    });
  }
  return null;
}
