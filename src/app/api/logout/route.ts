import { destroySession } from "@/lib/auth";
import { json } from "@/lib/api";
import { handleError, requireAdminSession } from "@/lib/guards";
import { validateCsrf } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    const csrf = await validateCsrf(request);
    if (csrf) return csrf;
    await destroySession();
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
