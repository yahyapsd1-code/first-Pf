import { json } from "@/lib/api";
import { listAudit } from "@/lib/repo";
import { handleError, requireAdminSession } from "@/lib/guards";

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    return json(await listAudit(40));
  } catch (e) {
    return handleError(e);
  }
}
