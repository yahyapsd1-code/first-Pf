import { json, revalidatePublic } from "@/lib/api";
import { adminMutation, handleError } from "@/lib/guards";
import { deleteMedia, writeAudit } from "@/lib/repo";
import { getClientIp } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const auth = await adminMutation(request, { scope: "media" });
    if (!auth.ok) return auth.response;
    await deleteMedia(id);
    const ip = await getClientIp();
    await writeAudit({ action: "media_delete", entity: "media", entityId: id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
