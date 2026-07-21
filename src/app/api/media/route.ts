import { json, parseJson, revalidatePublic } from "@/lib/api";
import { mediaCreateSchema } from "@/lib/validation";
import { adminMutation, handleError, requireAdminSession } from "@/lib/guards";
import { createMedia, listMedia, writeAudit } from "@/lib/repo";
import { getClientIp } from "@/lib/security";

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get("folder") ?? undefined;
    return json(await listMedia(folder ?? undefined));
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await adminMutation(request, { scope: "media" });
    if (!auth.ok) return auth.response;
    const body = await parseJson(request, mediaCreateSchema);
    if (!body.ok) return body.response;
    const item = await createMedia(body.data);
    const ip = await getClientIp();
    await writeAudit({ action: "media_create", entity: "media", entityId: item?.id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json(item, 201);
  } catch (e) {
    return handleError(e);
  }
}
