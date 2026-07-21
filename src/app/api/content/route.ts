import { json } from "@/lib/api";
import { getPublicContent } from "@/lib/repo";
import { handleError } from "@/lib/guards";

export const dynamic = "force-dynamic";

/** Single payload powering the entire public website. */
export async function GET() {
  try {
    const content = await getPublicContent();
    return json(content);
  } catch (e) {
    return handleError(e);
  }
}
