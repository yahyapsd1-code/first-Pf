import { json, parseJson, revalidatePublic } from "@/lib/api";
import { testimonialCreateSchema } from "@/lib/validation";
import { adminMutation, handleError, requireAdminSession } from "@/lib/guards";
import { createTestimonial, listTestimonials, writeAudit } from "@/lib/repo";
import { getClientIp } from "@/lib/security";

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    return json(await listTestimonials(true));
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await adminMutation(request, { scope: "testimonial" });
    if (!auth.ok) return auth.response;
    const body = await parseJson(request, testimonialCreateSchema);
    if (!body.ok) return body.response;
    const item = await createTestimonial(body.data);
    const ip = await getClientIp();
    await writeAudit({ action: "testimonial_create", entity: "testimonial", entityId: item?.id, ip, userId: auth.session.sub });
    revalidatePublic();
    return json(item, 201);
  } catch (e) {
    return handleError(e);
  }
}
