import { json } from "@/lib/api";
import { adminMutation, handleError } from "@/lib/guards";
import { deleteMessage, markMessageRead, writeAudit } from "@/lib/repo";
import { getClientIp } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const auth = await adminMutation(request, { scope: "message" });
    if (!auth.ok) return auth.response;
    const body = (await request.json().catch(() => ({}))) as { read?: boolean };
    await markMessageRead(id, body.read ?? true);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const auth = await adminMutation(request, { scope: "message" });
    if (!auth.ok) return auth.response;
    await deleteMessage(id);
    const ip = await getClientIp();
    await writeAudit({ action: "message_delete", entity: "message", entityId: id, ip, userId: auth.session.sub });
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
