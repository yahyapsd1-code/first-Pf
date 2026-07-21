import { json } from "@/lib/api";
import { ensureCsrf } from "@/lib/security";
import { handleError } from "@/lib/guards";

/** Public: primes the readable CSRF cookie that mutating requests echo back. */
export async function GET() {
  try {
    const token = await ensureCsrf();
    return json({ token });
  } catch (e) {
    return handleError(e);
  }
}
