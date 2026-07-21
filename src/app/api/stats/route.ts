import { json } from "@/lib/api";
import { getDashboardStats } from "@/lib/repo";
import { handleError, requireAdminSession } from "@/lib/guards";

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    return json(await getDashboardStats());
  } catch (e) {
    return handleError(e);
  }
}
