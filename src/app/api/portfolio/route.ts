import { json, parseJson, revalidatePublic } from "@/lib/api";
import { portfolioCreateSchema } from "@/lib/validation";
import { adminMutation, handleError, requireAdminSession } from "@/lib/guards";
import { createPortfolio, listPortfolio, writeAudit } from "@/lib/repo";
import { getClientIp } from "@/lib/security";

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    return json(await listPortfolio(true));
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await adminMutation(request, { scope: "portfolio" });
    if (!auth.ok) return auth.response;
    const body = await parseJson(request, portfolioCreateSchema);
    if (!body.ok) return body.response;
    const item = await createPortfolio(body.data);
    const ip = await getClientIp();
    await writeAudit({ action: "portfolio_create", entity: "portfolio", entityId: item?.id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json(item, 201);
  } catch (e) {
    return handleError(e);
  }
}
