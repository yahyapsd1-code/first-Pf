import { login } from "@/lib/auth";
import { apiError, json, parseJson } from "@/lib/api";
import { loginSchema } from "@/lib/validation";
import { ensureCsrf, rateLimitedRequest } from "@/lib/security";
import { handleError } from "@/lib/guards";

export async function POST(request: Request) {
  try {
    const limited = await rateLimitedRequest(8, "login");
    if (limited) return limited;

    const body = await parseJson(request, loginSchema);
    if (!body.ok) return body.response;

    const admin = await login(body.data.username, body.data.password);
    if (!admin) return apiError("Invalid credentials", 401);

    const csrf = await ensureCsrf();
    return json({ ok: true, admin, csrf });
  } catch (e) {
    return handleError(e);
  }
}
