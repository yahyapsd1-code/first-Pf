import { apiError, json, parseJson, revalidatePublic } from "@/lib/api";
import {
  aboutSchema,
  contactSchema,
  footerSchema,
  heroSchema,
  journeySchema,
  sectionParam,
  seoSchema,
  servicesSchema,
  settingsSchema,
  socialSchema,
  statisticsSchema,
  themeSchema,
  workflowSchema,
} from "@/lib/validation";
import {
  updateAbout,
  updateContact,
  updateFooter,
  updateHero,
  updateJourney,
  updateSeo,
  updateServices,
  updateSettings,
  updateSocial,
  updateStatistics,
  updateTheme,
  updateWorkflow,
  writeAudit,
} from "@/lib/repo";
import { adminMutation, handleError } from "@/lib/guards";
import { getClientIp } from "@/lib/security";

type Ctx = { params: Promise<{ section: string }> };

export async function PUT(request: Request, { params }: Ctx) {
  try {
    const auth = await adminMutation(request, { scope: "section" });
    if (!auth.ok) return auth.response;

    const { section } = await params;
    const parsed = sectionParam.safeParse(section);
    if (!parsed.success) return apiError("Unknown section", 404);

    switch (parsed.data) {
      case "hero": { const b = await parseJson(request, heroSchema); if (!b.ok) return b.response; await updateHero(b.data); break; }
      case "about": { const b = await parseJson(request, aboutSchema); if (!b.ok) return b.response; await updateAbout(b.data); break; }
      case "workflow": { const b = await parseJson(request, workflowSchema); if (!b.ok) return b.response; await updateWorkflow(b.data); break; }
      case "journey": { const b = await parseJson(request, journeySchema); if (!b.ok) return b.response; await updateJourney(b.data); break; }
      case "services": { const b = await parseJson(request, servicesSchema); if (!b.ok) return b.response; await updateServices(b.data); break; }
      case "statistics": { const b = await parseJson(request, statisticsSchema); if (!b.ok) return b.response; await updateStatistics(b.data); break; }
      case "settings": { const b = await parseJson(request, settingsSchema); if (!b.ok) return b.response; await updateSettings(b.data); break; }
      case "contact": { const b = await parseJson(request, contactSchema); if (!b.ok) return b.response; await updateContact(b.data); break; }
      case "social": { const b = await parseJson(request, socialSchema); if (!b.ok) return b.response; await updateSocial(b.data); break; }
      case "footer": { const b = await parseJson(request, footerSchema); if (!b.ok) return b.response; await updateFooter(b.data); break; }
      case "theme": { const b = await parseJson(request, themeSchema); if (!b.ok) return b.response; await updateTheme(b.data); break; }
      case "seo": { const b = await parseJson(request, seoSchema); if (!b.ok) return b.response; await updateSeo(b.data); break; }
    }

    const ip = await getClientIp();
    await writeAudit({ action: "section_update", entity: parsed.data, ip, userId: auth.session.sub });
    revalidatePublic();
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
