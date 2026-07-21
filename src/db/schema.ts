import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  real,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/*  Shared JSON shapes (stored as JSONB columns, fully typed)         */
/* ------------------------------------------------------------------ */

export type FloatingCard = { label: string; value: string };
export type Skill = { name: string; level: number };
export type StatItem = { label: string; value: string; prefix?: string; suffix?: string };
export type WorkflowStep = { title: string; description: string; icon: string };
export type JourneyItem = { year: string; title: string; description: string };
export type QuickLink = { label: string; href: string };

/* ------------------------------------------------------------------ */
/*  Admin / Auth                                                      */
/* ------------------------------------------------------------------ */

export const admins = pgTable(
  "admins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    username: text("username").notNull().unique(),
    email: text("email").notNull().unique(),
    name: text("name").notNull().default("Administrator"),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("admin"),
    passwordChangedAt: timestamp("password_changed_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("admins_email_idx").on(t.email)],
);

/* ------------------------------------------------------------------ */
/*  Single-record content tables                                      */
/* ------------------------------------------------------------------ */

export const hero = pgTable("hero", {
  id: uuid("id").primaryKey().defaultRandom(),
  badge: text("badge").notNull().default("YouTube Thumbnail Specialist"),
  titleLine1: text("title_line_1").notNull().default("Professional"),
  titleLine2: text("title_line_2").notNull().default("YouTube"),
  titleHighlight: text("title_highlight").notNull().default("Thumbnail Designer"),
  description: text("description").notNull().default(""),
  ctaPrimaryLabel: text("cta_primary_label").notNull().default("View Portfolio"),
  ctaPrimaryHref: text("cta_primary_href").notNull().default("#portfolio"),
  ctaSecondaryLabel: text("cta_secondary_label").notNull().default("Contact Me"),
  ctaSecondaryHref: text("cta_secondary_href").notNull().default("#contact"),
  profileImage: text("profile_image").notNull().default(""),
  profileImagePublicId: text("profile_image_public_id"),
  showStars: boolean("show_stars").notNull().default(true),
  starsRating: integer("stars_rating").notNull().default(5),
  starsLabel: text("stars_label").notNull().default("Trusted by creators worldwide"),
  floatingCards: jsonb("floating_cards").$type<FloatingCard[]>().notNull().default([]),
  glowStrength: integer("glow_strength").notNull().default(40),
  mouseEffects: boolean("mouse_effects").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const about = pgTable("about", {
  id: uuid("id").primaryKey().defaultRandom(),
  heading: text("heading").notNull().default("About Me"),
  bio: text("bio").notNull().default(""),
  image: text("image").notNull().default(""),
  imagePublicId: text("image_public_id"),
  skills: jsonb("skills").$type<Skill[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workflow = pgTable("workflow", {
  id: uuid("id").primaryKey().defaultRandom(),
  heading: text("heading").notNull().default("My Workflow"),
  subheading: text("subheading").notNull().default(""),
  steps: jsonb("steps").$type<WorkflowStep[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const journey = pgTable("journey", {
  id: uuid("id").primaryKey().defaultRandom(),
  heading: text("heading").notNull().default("My Journey"),
  subheading: text("subheading").notNull().default(""),
  items: jsonb("items").$type<JourneyItem[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  heading: text("heading").notNull().default("What I Do"),
  subheading: text("subheading").notNull().default(""),
  title: text("title").notNull().default("YouTube Thumbnail Design"),
  description: text("description").notNull().default(""),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  priceLabel: text("price_label").notNull().default("Custom Quote"),
  ctaLabel: text("cta_label").notNull().default("Start a Project"),
  ctaHref: text("cta_href").notNull().default("#contact"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const statistics = pgTable("statistics", {
  id: uuid("id").primaryKey().defaultRandom(),
  heading: text("heading").notNull().default("By The Numbers"),
  subheading: text("subheading").notNull().default(""),
  items: jsonb("items").$type<StatItem[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  siteName: text("site_name").notNull().default("THUMBNAIL.STUDIO"),
  logoText: text("logo_text").notNull().default("THUMBNAIL.STUDIO"),
  tagline: text("tagline").notNull().default(""),
  enableLoadingScreen: boolean("enable_loading_screen").notNull().default(true),
  enableCustomCursor: boolean("enable_custom_cursor").notNull().default(true),
  contactEmail: text("contact_email").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contact = pgTable("contact", {
  id: uuid("id").primaryKey().defaultRandom(),
  heading: text("heading").notNull().default("Let's Create Something Bold"),
  subheading: text("subheading").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  location: text("location").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const socialLinks = pgTable("social_links", {
  id: uuid("id").primaryKey().defaultRandom(),
  instagram: text("instagram").notNull().default("https://instagram.com"),
  x: text("x").notNull().default("https://x.com"),
  discord: text("discord").notNull().default("https://discord.com"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const footer = pgTable("footer", {
  id: uuid("id").primaryKey().defaultRandom(),
  heading: text("heading").notNull().default("Let's make your next thumbnail impossible to scroll past."),
  description: text("description").notNull().default(""),
  copyright: text("copyright").notNull().default(""),
  quickLinks: jsonb("quick_links").$type<QuickLink[]>().notNull().default([]),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const theme = pgTable("theme", {
  id: uuid("id").primaryKey().defaultRandom(),
  primaryColor: text("primary_color").notNull().default("#e11d2e"),
  secondaryColor: text("secondary_color").notNull().default("#1a1a1f"),
  accentColor: text("accent_color").notNull().default("#ff4d5e"),
  backgroundColor: text("background_color").notNull().default("#060608"),
  surfaceColor: text("surface_color").notNull().default("#0e0e13"),
  textColor: text("text_color").notNull().default("#f5f5f7"),
  mutedColor: text("muted_color").notNull().default("#8a8a96"),
  headingFont: text("heading_font").notNull().default("'Space Grotesk', sans-serif"),
  bodyFont: text("body_font").notNull().default("'Inter', sans-serif"),
  radius: real("radius").notNull().default(16),
  buttonRadius: real("button_radius").notNull().default(999),
  glowStrength: integer("glow_strength").notNull().default(40),
  gridVisible: boolean("grid_visible").notNull().default(true),
  gridOpacity: real("grid_opacity").notNull().default(0.06),
  animationSpeed: real("animation_speed").notNull().default(1),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const seo = pgTable("seo", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull().default(""),
  description: text("description").notNull().default(""),
  keywords: text("keywords").array().notNull().default([]),
  ogTitle: text("og_title").notNull().default(""),
  ogDescription: text("og_description").notNull().default(""),
  ogImage: text("og_image").notNull().default(""),
  ogImagePublicId: text("og_image_public_id"),
  twitterCard: text("twitter_card").notNull().default("summary_large_image"),
  twitterTitle: text("twitter_title").notNull().default(""),
  twitterDescription: text("twitter_description").notNull().default(""),
  robots: text("robots").notNull().default("index, follow"),
  canonical: text("canonical").notNull().default(""),
  favicon: text("favicon").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/* ------------------------------------------------------------------ */
/*  Per-section backgrounds                                           */
/* ------------------------------------------------------------------ */

export const backgrounds = pgTable(
  "backgrounds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    section: text("section").notNull().unique(),
    type: text("type").notNull().default("gradient"), // image | video | gradient | color
    desktopUrl: text("desktop_url").notNull().default(""),
    desktopPublicId: text("desktop_public_id"),
    mobileUrl: text("mobile_url").notNull().default(""),
    mobilePublicId: text("mobile_public_id"),
    gradient: text("gradient").notNull().default(""),
    color: text("color").notNull().default("#060608"),
    overlay: boolean("overlay").notNull().default(true),
    overlayColor: text("overlay_color").notNull().default("#060608"),
    opacity: real("opacity").notNull().default(0.5),
    blur: real("blur").notNull().default(0),
    brightness: real("brightness").notNull().default(100),
    contrast: real("contrast").notNull().default(100),
    saturation: real("saturation").notNull().default(100),
    grid: boolean("grid").notNull().default(true),
    gridOpacity: real("grid_opacity").notNull().default(0.06),
    particles: boolean("particles").notNull().default(false),
    parallax: boolean("parallax").notNull().default(true),
    animationSpeed: real("animation_speed").notNull().default(1),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("backgrounds_section_idx").on(t.section)],
);

/* ------------------------------------------------------------------ */
/*  Multi-record tables                                               */
/* ------------------------------------------------------------------ */

export const portfolio = pgTable(
  "portfolio",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    imageUrl: text("image_url").notNull(),
    publicId: text("public_id"),
    thumbnailPublicId: text("thumbnail_public_id"),
    tags: text("tags").array().notNull().default([]),
    published: boolean("published").notNull().default(true),
    featured: boolean("featured").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(0),
    views: integer("views").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("portfolio_published_idx").on(t.published, t.displayOrder),
    index("portfolio_featured_idx").on(t.featured),
  ],
);

export const testimonials = pgTable(
  "testimonials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    role: text("role").notNull().default(""),
    avatar: text("avatar").notNull().default(""),
    avatarPublicId: text("avatar_public_id"),
    content: text("content").notNull(),
    rating: integer("rating").notNull().default(5),
    published: boolean("published").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("testimonials_published_idx").on(t.published, t.displayOrder)],
);

export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    url: text("url").notNull(),
    publicId: text("public_id"),
    format: text("format").notNull().default("image"),
    width: integer("width").notNull().default(0),
    height: integer("height").notNull().default(0),
    bytes: integer("bytes").notNull().default(0),
    alt: text("alt").notNull().default(""),
    folder: text("folder").notNull().default("general"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("media_folder_idx").on(t.folder), index("media_public_id_idx").on(t.publicId)],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    subject: text("subject").notNull().default(""),
    message: text("message").notNull(),
    read: boolean("read").notNull().default(false),
    ip: text("ip"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("messages_read_idx").on(t.read), index("messages_created_idx").on(t.createdAt)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    action: text("action").notNull(),
    entity: text("entity").notNull().default(""),
    entityId: text("entity_id"),
    details: jsonb("details"),
    userId: text("user_id"),
    ip: text("ip"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("audit_action_idx").on(t.action), index("audit_created_idx").on(t.createdAt)],
);

export type Admin = typeof admins.$inferSelect;
export type Hero = typeof hero.$inferSelect;
export type About = typeof about.$inferSelect;
export type Workflow = typeof workflow.$inferSelect;
export type Journey = typeof journey.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Statistics = typeof statistics.$inferSelect;
export type Setting = typeof settings.$inferSelect;
export type Contact = typeof contact.$inferSelect;
export type SocialLink = typeof socialLinks.$inferSelect;
export type Footer = typeof footer.$inferSelect;
export type Theme = typeof theme.$inferSelect;
export type Seo = typeof seo.$inferSelect;
export type Background = typeof backgrounds.$inferSelect;
export type PortfolioItem = typeof portfolio.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type MediaItem = typeof media.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
