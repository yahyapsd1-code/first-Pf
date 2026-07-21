import { eq } from "drizzle-orm";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { json } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { handleError } from "@/lib/guards";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return json({ admin: null });
    const [admin] = await db
      .select({
        id: admins.id,
        username: admins.username,
        email: admins.email,
        name: admins.name,
        role: admins.role,
      })
      .from(admins)
      .where(eq(admins.id, session.sub))
      .limit(1);
    if (!admin) return json({ admin: null });
    return json({ admin });
  } catch (e) {
    return handleError(e);
  }
}
