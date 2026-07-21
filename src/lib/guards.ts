import "server-only";
import type { SessionPayload } from "@/lib/session";
import { getSession } from "@/lib/auth";
import { apiError } from "@/lib/api";
import { rateLimitedRequest, validateCsrf } from "@/lib/security";

export function handleError(e: unknown): Response {
  if (e instanceof Response) return e;
  console.error("[api] error:", e);
  return apiError("Internal server error", 500);
}

export type AuthResult =
  | { ok: true; session: SessionPayload }
  | { ok: false; response: Response };

export async function requireAdminSession(): Promise<AuthResult> {
  const session = await getSession();
  if (!session) return { ok: false, response: apiError("Unauthorized", 401) };
  return { ok: true, session };
}

/** Authorise + rate-limit + CSRF guard for mutating admin endpoints. */
export async function adminMutation(
  request: Request,
  opts: { limit?: number; scope?: string } = {},
): Promise<AuthResult | { ok: false; response: Response }> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;
  const limited = await rateLimitedRequest(opts.limit ?? 120, opts.scope ?? "mutation");
  if (limited) return { ok: false, response: limited };
  const csrf = await validateCsrf(request);
  if (csrf) return { ok: false, response: csrf };
  return auth;
}
