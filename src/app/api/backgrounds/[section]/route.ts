import { json, parseJson, revalidatePublic } from "@/lib/api";
import { backgroundSchema } from "@/lib/validation";
import { adminMutation, handleError } from "@/lib/guards";
import { upsertBackground, writeAudit } from "@/lib/repo";
import { getClientIp } from "@/lib/security";

type Ctx = { params: Promise<{ section: string }> };

export async function PUT(request: Request, { params }: Ctx) {
  try {
    const { section } = await params;
    const auth = await adminMutation(request, { scope: "background" });
    if (!auth.ok) return auth.response;
    const body = await parseJson(request, backgroundSchema);
    if (!body.ok) return body.response;
    const row = await upsertBackground({ ...body.data, section });
    const ip = await getClientIp();
    await writeAudit({ action: "background_update", entity: "background", entityId: section, ip, userId: auth.session.sub });
    revalidatePublic();
    return json(row);
  } catch (e) {
    return handleError(e);
  }
}
