import { z } from "zod";

/** A safe URL string (http/https) or empty string. */
export const urlOrEmpty = z
  .string()
  .max(2000)
  .refine(
    (v) => v === "" || /^https?:\/\/.+/i.test(v),
    { message: "Must be a valid http(s) URL" },
  );

/** A Cloudinary URL specifically, or empty. */
export const cloudinaryUrl = z
  .string()
  .max(2000)
  .refine(
    (v) => v === "" || /res\.cloudinary\.com/i.test(v) || /^\/images\/.+/i.test(v) || /^https?:\/\/.+/i.test(v),
    { message: "Must be a valid image URL" },
  );

export const email = z.string().trim().toLowerCase().email().max(254);

export const idParam = z.object({ id: z.string().uuid() });

export const sectionParam = z.enum([
  "hero",
  "about",
  "workflow",
  "journey",
  "services",
  "statistics",
  "settings",
  "contact",
  "social",
  "footer",
  "theme",
  "seo",
]);

export const floatingCardSchema = z.object({
  label: z.string().max(120),
  value: z.string().max(60),
});
export const skillSchema = z.object({
  name: z.string().max(120),
  level: z.number().min(0).max(100),
});
export const statItemSchema = z.object({
  label: z.string().max(120),
  value: z.string().max(60),
  prefix: z.string().max(10).optional().default(""),
  suffix: z.string().max(10).optional().default(""),
});
export const workflowStepSchema = z.object({
  title: z.string().max(120),
  description: z.string().max(500),
  icon: z.string().max(60),
});
export const journeyItemSchema = z.object({
  year: z.string().max(20),
  title: z.string().max(120),
  description: z.string().max(500),
});
export const quickLinkSchema = z.object({
  label: z.string().max(120),
  href: z.string().max(500),
});

export const heroSchema = z.object({
  badge: z.string().max(120),
  titleLine1: z.string().max(120),
  titleLine2: z.string().max(120),
  titleHighlight: z.string().max(120),
  description: z.string().max(2000),
  ctaPrimaryLabel: z.string().max(60),
  ctaPrimaryHref: z.string().max(500),
  ctaSecondaryLabel: z.string().max(60),
  ctaSecondaryHref: z.string().max(500),
  profileImage: cloudinaryUrl,
  profileImagePublicId: z.string().max(300).optional().nullable(),
  showStars: z.boolean(),
  starsRating: z.number().int().min(1).max(5),
  starsLabel: z.string().max(200),
  floatingCards: z.array(floatingCardSchema).max(8),
  glowStrength: z.number().int().min(0).max(100),
  mouseEffects: z.boolean(),
});

export const aboutSchema = z.object({
  heading: z.string().max(120),
  bio: z.string().max(5000),
  image: cloudinaryUrl,
  imagePublicId: z.string().max(300).optional().nullable(),
  skills: z.array(skillSchema).max(12),
});

export const workflowSchema = z.object({
  heading: z.string().max(120),
  subheading: z.string().max(300),
  steps: z.array(workflowStepSchema).max(8),
});

export const journeySchema = z.object({
  heading: z.string().max(120),
  subheading: z.string().max(300),
  items: z.array(journeyItemSchema).max(20),
});

export const servicesSchema = z.object({
  heading: z.string().max(120),
  subheading: z.string().max(300),
  title: z.string().max(120),
  description: z.string().max(2000),
  features: z.array(z.string().max(200)).max(20),
  priceLabel: z.string().max(60),
  ctaLabel: z.string().max(60),
  ctaHref: z.string().max(500),
});

export const statisticsSchema = z.object({
  heading: z.string().max(120),
  subheading: z.string().max(300),
  items: z.array(statItemSchema).max(8),
});

export const settingsSchema = z.object({
  siteName: z.string().max(120),
  logoText: z.string().max(60),
  tagline: z.string().max(300),
  enableLoadingScreen: z.boolean(),
  enableCustomCursor: z.boolean(),
  contactEmail: email.or(z.literal("")),
});

export const contactSchema = z.object({
  heading: z.string().max(120),
  subheading: z.string().max(300),
  email: email.or(z.literal("")),
  phone: z.string().max(60),
  location: z.string().max(120),
});

export const socialSchema = z.object({
  instagram: urlOrEmpty,
  x: urlOrEmpty,
  discord: urlOrEmpty,
});

export const footerSchema = z.object({
  heading: z.string().max(300),
  description: z.string().max(1000),
  copyright: z.string().max(300),
  quickLinks: z.array(quickLinkSchema).max(12),
});

export const themeSchema = z.object({
  primaryColor: z.string().max(20),
  secondaryColor: z.string().max(20),
  accentColor: z.string().max(20),
  backgroundColor: z.string().max(20),
  surfaceColor: z.string().max(20),
  textColor: z.string().max(20),
  mutedColor: z.string().max(20),
  headingFont: z.string().max(120),
  bodyFont: z.string().max(120),
  radius: z.number().min(0).max(40),
  buttonRadius: z.number().min(0).max(999),
  glowStrength: z.number().int().min(0).max(100),
  gridVisible: z.boolean(),
  gridOpacity: z.number().min(0).max(1),
  animationSpeed: z.number().min(0).max(4),
});

export const seoSchema = z.object({
  title: z.string().max(200),
  description: z.string().max(500),
  keywords: z.array(z.string().max(80)).max(40),
  ogTitle: z.string().max(200),
  ogDescription: z.string().max(500),
  ogImage: cloudinaryUrl,
  ogImagePublicId: z.string().max(300).optional().nullable(),
  twitterCard: z.string().max(40),
  twitterTitle: z.string().max(200),
  twitterDescription: z.string().max(500),
  robots: z.string().max(120),
  canonical: z.string().max(500),
  favicon: cloudinaryUrl,
});

export const backgroundSchema = z.object({
  section: z.string().max(60),
  type: z.enum(["image", "video", "gradient", "color"]),
  desktopUrl: urlOrEmpty,
  desktopPublicId: z.string().max(300).optional().nullable(),
  mobileUrl: urlOrEmpty,
  mobilePublicId: z.string().max(300).optional().nullable(),
  gradient: z.string().max(500),
  color: z.string().max(20),
  overlay: z.boolean(),
  overlayColor: z.string().max(20),
  opacity: z.number().min(0).max(1),
  blur: z.number().min(0).max(40),
  brightness: z.number().min(0).max(200),
  contrast: z.number().min(0).max(200),
  saturation: z.number().min(0).max(200),
  grid: z.boolean(),
  gridOpacity: z.number().min(0).max(1),
  particles: z.boolean(),
  parallax: z.boolean(),
  animationSpeed: z.number().min(0).max(4),
});

export const portfolioCreateSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000),
  imageUrl: cloudinaryUrl,
  publicId: z.string().max(300).optional().nullable(),
  thumbnailPublicId: z.string().max(300).optional().nullable(),
  tags: z.array(z.string().max(60)).max(20),
  published: z.boolean(),
  featured: z.boolean(),
  displayOrder: z.number().int().min(0).max(100000),
});

export const portfolioUpdateSchema = portfolioCreateSchema.partial();

export const testimonialCreateSchema = z.object({
  name: z.string().min(1).max(120),
  role: z.string().max(120),
  avatar: cloudinaryUrl,
  avatarPublicId: z.string().max(300).optional().nullable(),
  content: z.string().min(1).max(1000),
  rating: z.number().int().min(1).max(5),
  published: z.boolean(),
  displayOrder: z.number().int().min(0).max(100000),
});

export const testimonialUpdateSchema = testimonialCreateSchema.partial();

export const mediaCreateSchema = z.object({
  url: cloudinaryUrl,
  publicId: z.string().max(300).optional().nullable(),
  format: z.enum(["image", "video", "raw"]).default("image"),
  width: z.number().int().min(0).max(100000).default(0),
  height: z.number().int().min(0).max(100000).default(0),
  bytes: z.number().int().min(0).max(5000000000).default(0),
  alt: z.string().max(300).default(""),
  folder: z.string().max(120).default("general"),
});

export const messageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: email,
  subject: z.string().trim().max(200),
  message: z.string().trim().min(5).max(5000),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(120),
  password: z.string().min(1).max(200),
  /** CSRF-style token tied to the loading screen. */
  intent: z.string().max(20).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
});

export const updateAccountSchema = z.object({
  username: z.string().trim().min(2).max(120).optional(),
  email: email.optional(),
  name: z.string().max(120).optional(),
});
