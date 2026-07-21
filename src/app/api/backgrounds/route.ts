import { json } from "@/lib/api";
import { handleError } from "@/lib/guards";
import { listBackgrounds } from "@/lib/repo";

export const dynamic = "force-dynamic";

/** Public: all section background configs. */
export async function GET() {
  try {
    return json(await listBackgrounds());
  } catch (e) {
    return handleError(e);
  }
}
