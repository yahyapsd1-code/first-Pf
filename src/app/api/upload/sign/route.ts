import { json } from "@/lib/api";
import { buildUploadSignature } from "@/lib/cloudinary";
import { handleError, requireAdminSession } from "@/lib/guards";

/** Admin-only: returns a signed payload for direct-to-Cloudinary browser upload. */
export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    const signature = buildUploadSignature("thumbnail-studio");
    return json({ configured: Boolean(signature), signature });
  } catch (e) {
    return handleError(e);
  }
}
