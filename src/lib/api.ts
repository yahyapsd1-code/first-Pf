import "server-only";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

export function json(data: unknown, status = 200, init?: ResponseInit): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...(init?.headers ?? {}) },
  });
}

export function apiError(message: string, status = 400): Response {
  return json({ error: message }, status);
}

export async function parseJson<T>(request: Request, schema: { safeParse: (d: unknown) => { success: true; data: T } | { success: false; error: ZodError } }): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { ok: false, response: apiError("Invalid JSON body", 400) };
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    const first = result.error.issues[0];
    return { ok: false, response: apiError(first ? `${first.path.join(".")}: ${first.message}` : "Validation failed", 422) };
  }
  return { ok: true, data: result.data };
}

/** Centralise cache invalidation so every write updates the public site. */
export function revalidatePublic(): void {
  try {
    revalidatePath("/", "layout");
  } catch (err) {
    console.error("[revalidate] failed:", err);
  }
}
