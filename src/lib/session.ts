import { SignJWT, jwtVerify, type JWTPayload } from "jose";

/**
 * Edge-compatible session token helpers. This module MUST stay free of Node
 * only APIs (bcrypt, next/headers, the db pool) so it can be imported by the
 * middleware running on the Edge runtime.
 */

export const SESSION_COOKIE = "ts_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload extends JWTPayload {
  sub: string;
  username: string;
  role: string;
  /** Epoch ms of password change — used to invalidate stale sessions. */
  pw: number;
}

function getSecret(): Uint8Array {
  const raw =
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    // Dev-only fallback so the app never crashes when the secret is unset.
    "__thumbnail_studio_dev_secret__";
  return new TextEncoder().encode(raw);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
