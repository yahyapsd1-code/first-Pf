import { apiError, json, parseJson, revalidatePublic } from "@/lib/api";
import { portfolioUpdateSchema } from "@/lib/validation";
import { adminMutation, handleError } from "@/lib/guards";
import { deletePortfolio, getPortfolio, incrementPortfolioViews, updatePortfolio, writeAudit } from "@/lib/repo";
import { getClientIp, rateLimitedRequest } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const limited = await rateLimitedRequest(200, "views");
    if (limited) return limited;
    const item = await getPortfolio(id);
    if (!item || !item.published) return apiError("Not found", 404);
    await incrementPortfolioViews(id);
    return json(item);
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const auth = await adminMutation(request, { scope: "portfolio" });
    if (!auth.ok) return auth.response;
    const body = await parseJson(request, portfolioUpdateSchema);
    if (!body.ok) return body.response;
    const item = await updatePortfolio(id, body.data);
    const ip = await getClientIp();
    await writeAudit({ action: "portfolio_update", entity: "portfolio", entityId: id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json(item);
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const auth = await adminMutation(request, { scope: "portfolio" });
    if (!auth.ok) return auth.response;
    await deletePortfolio(id);
    const ip = await getClientIp();
    await writeAudit({ action: "portfolio_delete", entity: "portfolio", entityId: id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
