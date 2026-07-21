import { json, parseJson } from "@/lib/api";
import { messageSchema } from "@/lib/validation";
import { handleError, requireAdminSession } from "@/lib/guards";
import { createMessage, listMessages } from "@/lib/repo";
import { getClientIp, rateLimitedRequest, validateCsrf } from "@/lib/security";

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    return json(await listMessages(false));
  } catch (e) {
    return handleError(e);
  }
}

/** Public contact form — rate limited & CSRF protected. */
export async function POST(request: Request) {
  try {
    const limited = await rateLimitedRequest(5, "contact");
    if (limited) return limited;
    const csrf = await validateCsrf(request);
    if (csrf) return csrf;

    const body = await parseJson(request, messageSchema);
    if (!body.ok) return body.response;

    const ip = await getClientIp();
    const userAgent = request.headers.get("user-agent") ?? "";
    await createMessage({
      name: body.data.name,
      email: body.data.email,
      subject: body.data.subject,
      message: body.data.message,
      ip,
      userAgent,
    });
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
