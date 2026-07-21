import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { apiError, json, parseJson } from "@/lib/api";
import { email } from "@/lib/validation";
import { handleError, requireAdminSession } from "@/lib/guards";
import { validateCsrf, getClientIp } from "@/lib/security";
import { createSession, hashPassword, verifyPassword } from "@/lib/auth";
import { writeAudit } from "@/lib/repo";

const schema = z.object({
  username: z.string().trim().min(2).max(120).optional(),
  email: email.optional(),
  name: z.string().max(120).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(200).optional(),
});

export async function PUT(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
    const csrf = await validateCsrf(request);
    if (csrf) return csrf;

    const body = await parseJson(request, schema);
    if (!body.ok) return body.response;
    const { username, email: newEmail, name, currentPassword, newPassword } = body.data;

    const [admin] = await db.select().from(admins).where(eq(admins.id, auth.session.sub)).limit(1);
    if (!admin) return apiError("Account not found", 404);

    const patch: Record<string, unknown> = { updatedAt: new Date() };
    if (username) patch.username = username.toLowerCase();
    if (newEmail) patch.email = newEmail;
    if (name) patch.name = name;

    if (newPassword) {
      if (!currentPassword) return apiError("Current password is required", 400);
      const ok = await verifyPassword(currentPassword, admin.passwordHash);
      if (!ok) return apiError("Current password is incorrect", 403);
      patch.passwordHash = await hashPassword(newPassword);
      patch.passwordChangedAt = new Date();
    }

    await db.update(admins).set(patch).where(eq(admins.id, admin.id));
    const [updated] = await db.select().from(admins).where(eq(admins.id, admin.id)).limit(1);
    if (updated) {
      // Keep this session alive; all others are invalidated by the new pw token.
      await createSession({
        id: updated.id,
        username: updated.username,
        role: updated.role,
        passwordChangedAt: updated.passwordChangedAt,
      });
    }

    const ip = await getClientIp();
    await writeAudit({
      action: newPassword ? "password_change" : "account_update",
      entity: "admin",
      entityId: admin.id,
      ip,
      userId: admin.id,
    });

    return json({
      ok: true,
      admin: updated
        ? { id: updated.id, username: updated.username, email: updated.email, name: updated.name, role: updated.role }
        : null,
    });
  } catch (e) {
    return handleError(e);
  }
}
