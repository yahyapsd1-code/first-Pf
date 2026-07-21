import { json, parseJson, revalidatePublic } from "@/lib/api";
import { testimonialUpdateSchema } from "@/lib/validation";
import { adminMutation, handleError } from "@/lib/guards";
import { deleteTestimonial, updateTestimonial, writeAudit } from "@/lib/repo";
import { getClientIp } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const auth = await adminMutation(request, { scope: "testimonial" });
    if (!auth.ok) return auth.response;
    const body = await parseJson(request, testimonialUpdateSchema);
    if (!body.ok) return body.response;
    await updateTestimonial(id, body.data);
    const ip = await getClientIp();
    await writeAudit({ action: "testimonial_update", entity: "testimonial", entityId: id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const auth = await adminMutation(request, { scope: "testimonial" });
    if (!auth.ok) return auth.response;
    await deleteTestimonial(id);
    const ip = await getClientIp();
    await writeAudit({ action: "testimonial_delete", entity: "testimonial", entityId: id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
