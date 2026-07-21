import "server-only";
import { count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  about,
  auditLogs,
  backgrounds,
  contact,
  footer,
  hero,
  journey,
  media,
  messages,
  portfolio,
  services,
  settings,
  seo,
  socialLinks,
  statistics,
  testimonials,
  theme,
  workflow,
} from "@/db/schema";
import type {
  About,
  Background,
  Contact,
  Footer,
  Hero,
  Journey,
  Seo,
  Service,
  Setting,
  SocialLink,
  Statistics,
  Theme,
  Workflow,
} from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { deleteAsset, isCloudinaryConfigured } from "@/lib/cloudinary";

async function safeQuery<T>(q: Promise<T[]>): Promise<T[]> {
  try {
    return await q;
  } catch (err) {
    console.error("[repo] query failed:", err);
    return [];
  }
}

async function getSingleton<T>(q: Promise<T[]>): Promise<T | null> {
  try {
    const rows = await q;
    return rows[0] ?? null;
  } catch (err) {
    console.error("[repo] getSingleton failed:", err);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Public content (one payload for the whole site)                   */
/* ------------------------------------------------------------------ */

export interface PublicContent {
  settings: Setting;
  hero: Hero;
  about: About;
  workflow: Workflow;
  journey: Journey;
  services: Service;
  statistics: Statistics;
  contact: Contact;
  social: SocialLink;
  footer: Footer;
  theme: Theme;
  seo: Seo;
  backgrounds: Background[];
  portfolio: (typeof portfolio.$inferSelect)[];
  testimonials: (typeof testimonials.$inferSelect)[];
}

export async function getPublicContent(): Promise<Partial<PublicContent>> {
  await ensureSeeded();

  const [
    settingsRow,
    heroRow,
    aboutRow,
    workflowRow,
    journeyRow,
    servicesRow,
    statisticsRow,
    contactRow,
    socialRow,
    footerRow,
    themeRow,
    seoRow,
    backgroundsRows,
    portfolioRows,
    testimonialRows,
  ] = await Promise.all([
    getSingleton(db.select().from(settings).limit(1)),
    getSingleton(db.select().from(hero).limit(1)),
    getSingleton(db.select().from(about).limit(1)),
    getSingleton(db.select().from(workflow).limit(1)),
    getSingleton(db.select().from(journey).limit(1)),
    getSingleton(db.select().from(services).limit(1)),
    getSingleton(db.select().from(statistics).limit(1)),
    getSingleton(db.select().from(contact).limit(1)),
    getSingleton(db.select().from(socialLinks).limit(1)),
    getSingleton(db.select().from(footer).limit(1)),
    getSingleton(db.select().from(theme).limit(1)),
    getSingleton(db.select().from(seo).limit(1)),
    safeQuery(db.select().from(backgrounds)),
    safeQuery(
      db
        .select()
        .from(portfolio)
        .where(eq(portfolio.published, true))
        .orderBy(portfolio.displayOrder, desc(portfolio.createdAt)),
    ),
    safeQuery(
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.published, true))
        .orderBy(testimonials.displayOrder),
    ),
  ]);

  return {
    settings: settingsRow ?? undefined,
    hero: heroRow ?? undefined,
    about: aboutRow ?? undefined,
    workflow: workflowRow ?? undefined,
    journey: journeyRow ?? undefined,
    services: servicesRow ?? undefined,
    statistics: statisticsRow ?? undefined,
    contact: contactRow ?? undefined,
    social: socialRow ?? undefined,
    footer: footerRow ?? undefined,
    theme: themeRow ?? undefined,
    seo: seoRow ?? undefined,
    backgrounds: backgroundsRows,
    portfolio: portfolioRows,
    testimonials: testimonialRows,
  };
}

/* ------------------------------------------------------------------ */
/*  Singleton updates (explicit & type-safe)                          */
/* ------------------------------------------------------------------ */

export async function updateHero(data: Partial<typeof hero.$inferInsert>) {
  const [existing] = await db.select({ id: hero.id }).from(hero).limit(1);
  if (existing) await db.update(hero).set({ ...data, updatedAt: new Date() }).where(eq(hero.id, existing.id));
  else await db.insert(hero).values(data as typeof hero.$inferInsert);
}
export async function updateAbout(data: Partial<typeof about.$inferInsert>) {
  const [existing] = await db.select({ id: about.id }).from(about).limit(1);
  if (existing) await db.update(about).set({ ...data, updatedAt: new Date() }).where(eq(about.id, existing.id));
  else await db.insert(about).values(data as typeof about.$inferInsert);
}
export async function updateWorkflow(data: Partial<typeof workflow.$inferInsert>) {
  const [existing] = await db.select({ id: workflow.id }).from(workflow).limit(1);
  if (existing) await db.update(workflow).set({ ...data, updatedAt: new Date() }).where(eq(workflow.id, existing.id));
  else await db.insert(workflow).values(data as typeof workflow.$inferInsert);
}
export async function updateJourney(data: Partial<typeof journey.$inferInsert>) {
  const [existing] = await db.select({ id: journey.id }).from(journey).limit(1);
  if (existing) await db.update(journey).set({ ...data, updatedAt: new Date() }).where(eq(journey.id, existing.id));
  else await db.insert(journey).values(data as typeof journey.$inferInsert);
}
export async function updateServices(data: Partial<typeof services.$inferInsert>) {
  const [existing] = await db.select({ id: services.id }).from(services).limit(1);
  if (existing) await db.update(services).set({ ...data, updatedAt: new Date() }).where(eq(services.id, existing.id));
  else await db.insert(services).values(data as typeof services.$inferInsert);
}
export async function updateStatistics(data: Partial<typeof statistics.$inferInsert>) {
  const [existing] = await db.select({ id: statistics.id }).from(statistics).limit(1);
  if (existing) await db.update(statistics).set({ ...data, updatedAt: new Date() }).where(eq(statistics.id, existing.id));
  else await db.insert(statistics).values(data as typeof statistics.$inferInsert);
}
export async function updateSettings(data: Partial<typeof settings.$inferInsert>) {
  const [existing] = await db.select({ id: settings.id }).from(settings).limit(1);
  if (existing) await db.update(settings).set({ ...data, updatedAt: new Date() }).where(eq(settings.id, existing.id));
  else await db.insert(settings).values(data as typeof settings.$inferInsert);
}
export async function updateContact(data: Partial<typeof contact.$inferInsert>) {
  const [existing] = await db.select({ id: contact.id }).from(contact).limit(1);
  if (existing) await db.update(contact).set({ ...data, updatedAt: new Date() }).where(eq(contact.id, existing.id));
  else await db.insert(contact).values(data as typeof contact.$inferInsert);
}
export async function updateSocial(data: Partial<typeof socialLinks.$inferInsert>) {
  const [existing] = await db.select({ id: socialLinks.id }).from(socialLinks).limit(1);
  if (existing) await db.update(socialLinks).set({ ...data, updatedAt: new Date() }).where(eq(socialLinks.id, existing.id));
  else await db.insert(socialLinks).values(data as typeof socialLinks.$inferInsert);
}
export async function updateFooter(data: Partial<typeof footer.$inferInsert>) {
  const [existing] = await db.select({ id: footer.id }).from(footer).limit(1);
  if (existing) await db.update(footer).set({ ...data, updatedAt: new Date() }).where(eq(footer.id, existing.id));
  else await db.insert(footer).values(data as typeof footer.$inferInsert);
}
export async function updateTheme(data: Partial<typeof theme.$inferInsert>) {
  const [existing] = await db.select({ id: theme.id }).from(theme).limit(1);
  if (existing) await db.update(theme).set({ ...data, updatedAt: new Date() }).where(eq(theme.id, existing.id));
  else await db.insert(theme).values(data as typeof theme.$inferInsert);
}
export async function updateSeo(data: Partial<typeof seo.$inferInsert>) {
  const [existing] = await db.select({ id: seo.id }).from(seo).limit(1);
  if (existing) await db.update(seo).set({ ...data, updatedAt: new Date() }).where(eq(seo.id, existing.id));
  else await db.insert(seo).values(data as typeof seo.$inferInsert);
}

/* ------------------------------------------------------------------ */
/*  Backgrounds                                                       */
/* ------------------------------------------------------------------ */

export async function getBackgroundsBySection(section: string) {
  return getSingleton(db.select().from(backgrounds).where(eq(backgrounds.section, section)).limit(1));
}

export async function upsertBackground(data: typeof backgrounds.$inferInsert) {
  const [existing] = await db.select({ id: backgrounds.id }).from(backgrounds).where(eq(backgrounds.section, data.section)).limit(1);
  if (existing) {
    await db.update(backgrounds).set({ ...data, updatedAt: new Date() }).where(eq(backgrounds.id, existing.id));
  } else {
    await db.insert(backgrounds).values(data);
  }
  return getBackgroundsBySection(data.section);
}

export async function listBackgrounds() {
  return safeQuery(db.select().from(backgrounds));
}

/* ------------------------------------------------------------------ */
/*  Portfolio                                                         */
/* ------------------------------------------------------------------ */

export async function listPortfolio(includeUnpublished = false) {
  return safeQuery(
    db
      .select()
      .from(portfolio)
      .where(includeUnpublished ? undefined : eq(portfolio.published, true))
      .orderBy(portfolio.displayOrder, desc(portfolio.createdAt)),
  );
}

export async function getPortfolio(id: string) {
  return getSingleton(db.select().from(portfolio).where(eq(portfolio.id, id)).limit(1));
}

export async function createPortfolio(data: typeof portfolio.$inferInsert) {
  const [row] = await db.insert(portfolio).values(data).returning();
  return row;
}

export async function updatePortfolio(id: string, data: Partial<typeof portfolio.$inferInsert>) {
  await db.update(portfolio).set({ ...data, updatedAt: new Date() }).where(eq(portfolio.id, id));
  return getPortfolio(id);
}

export async function deletePortfolio(id: string) {
  const item = await getPortfolio(id);
  if (item?.publicId) await deleteAsset(item.publicId);
  await db.delete(portfolio).where(eq(portfolio.id, id));
}

export async function incrementPortfolioViews(id: string) {
  try {
    await db.update(portfolio).set({ views: sql`${portfolio.views} + 1` }).where(eq(portfolio.id, id));
  } catch {
    /* non-critical */
  }
}

/* ------------------------------------------------------------------ */
/*  Testimonials                                                      */
/* ------------------------------------------------------------------ */

export async function listTestimonials(includeUnpublished = false) {
  return safeQuery(
    db
      .select()
      .from(testimonials)
      .where(includeUnpublished ? undefined : eq(testimonials.published, true))
      .orderBy(testimonials.displayOrder),
  );
}

export async function createTestimonial(data: typeof testimonials.$inferInsert) {
  const [row] = await db.insert(testimonials).values(data).returning();
  return row;
}

export async function updateTestimonial(id: string, data: Partial<typeof testimonials.$inferInsert>) {
  await db.update(testimonials).set({ ...data, updatedAt: new Date() }).where(eq(testimonials.id, id));
}

export async function deleteTestimonial(id: string) {
  const [row] = await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
  if (row?.avatarPublicId) await deleteAsset(row.avatarPublicId);
  await db.delete(testimonials).where(eq(testimonials.id, id));
}

/* ------------------------------------------------------------------ */
/*  Media                                                             */
/* ------------------------------------------------------------------ */

export async function listMedia(folder?: string) {
  return safeQuery(
    db
      .select()
      .from(media)
      .where(folder && folder !== "all" ? eq(media.folder, folder) : undefined)
      .orderBy(desc(media.createdAt)),
  );
}

export async function createMedia(data: typeof media.$inferInsert) {
  const [row] = await db.insert(media).values(data).returning();
  return row;
}

export async function deleteMedia(id: string) {
  const [row] = await db.select().from(media).where(eq(media.id, id)).limit(1);
  if (row?.publicId) await deleteAsset(row.publicId);
  await db.delete(media).where(eq(media.id, id));
}

/* ------------------------------------------------------------------ */
/*  Messages                                                          */
/* ------------------------------------------------------------------ */

export async function createMessage(data: typeof messages.$inferInsert) {
  const [row] = await db.insert(messages).values(data).returning();
  return row;
}

export async function listMessages(unreadOnly = false) {
  return safeQuery(
    db
      .select()
      .from(messages)
      .where(unreadOnly ? eq(messages.read, false) : undefined)
      .orderBy(desc(messages.createdAt)),
  );
}

export async function markMessageRead(id: string, read = true) {
  await db.update(messages).set({ read }).where(eq(messages.id, id));
}

export async function deleteMessage(id: string) {
  await db.delete(messages).where(eq(messages.id, id));
}

/* ------------------------------------------------------------------ */
/*  Audit logs                                                        */
/* ------------------------------------------------------------------ */

export async function writeAudit(entry: typeof auditLogs.$inferInsert) {
  try {
    await db.insert(auditLogs).values(entry);
  } catch (err) {
    console.error("[repo] audit log failed:", err);
  }
}

export async function listAudit(limit = 25) {
  return safeQuery(db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit));
}

/* ------------------------------------------------------------------ */
/*  Dashboard stats                                                   */
/* ------------------------------------------------------------------ */

export async function getDashboardStats() {
  const [
    portfolioRows,
    publishedRows,
    msgRows,
    unreadRows,
    testimonialRows,
    mediaRows,
    featuredRows,
    recentMsg,
    audit,
    topProjects,
  ] = await Promise.all([
    safeQuery(db.select({ value: count() }).from(portfolio)),
    safeQuery(db.select({ value: count() }).from(portfolio).where(eq(portfolio.published, true))),
    safeQuery(db.select({ value: count() }).from(messages)),
    safeQuery(db.select({ value: count() }).from(messages).where(eq(messages.read, false))),
    safeQuery(db.select({ value: count() }).from(testimonials)),
    safeQuery(db.select({ value: count() }).from(media)),
    safeQuery(db.select({ value: count() }).from(portfolio).where(eq(portfolio.featured, true))),
    safeQuery(db.select().from(messages).orderBy(desc(messages.createdAt)).limit(5)),
    safeQuery(db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(8)),
    safeQuery(db.select().from(portfolio).orderBy(desc(portfolio.views)).limit(5)),
  ]);

  return {
    portfolioTotal: portfolioRows[0]?.value ?? 0,
    portfolioPublished: publishedRows[0]?.value ?? 0,
    portfolioFeatured: featuredRows[0]?.value ?? 0,
    messagesTotal: msgRows[0]?.value ?? 0,
    messagesUnread: unreadRows[0]?.value ?? 0,
    testimonialsTotal: testimonialRows[0]?.value ?? 0,
    mediaTotal: mediaRows[0]?.value ?? 0,
    totalViews: topProjects.reduce((sum, p) => sum + (p.views ?? 0), 0),
    databaseStatus: "online",
    cloudinaryStatus: isCloudinaryConfigured() ? "connected" : "not-configured",
    recentMessages: recentMsg,
    activity: audit,
    topProjects,
  };
}
