import "server-only";
import { count, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  about,
  admins,
  backgrounds,
  contact,
  footer,
  hero,
  journey,
  media,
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
import { hashPassword } from "@/lib/auth";

const SECTIONS = [
  "hero",
  "about",
  "statistics",
  "workflow",
  "journey",
  "services",
  "portfolio",
  "testimonials",
  "contact",
  "footer",
];

const STOCK = [
  "https://images.pexels.com/photos/17279851/pexels-photo-17279851.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/10075566/pexels-photo-10075566.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/6373116/pexels-photo-6373116.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/6758828/pexels-photo-6758828.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/9688283/pexels-photo-9688283.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  "https://images.pexels.com/photos/28551572/pexels-photo-28551572.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
];

/**
 * Idempotent first-run seeding. If the database is empty we insert production
 * default content so the public site never renders blank or throws.
 * Safe to call on every request — it short-circuits when content exists.
 */
let seedingPromise: Promise<void> | null = null;

/**
 * Idempotent, concurrency-safe seeding. Multiple in-flight callers (a page,
 * its layout and its metadata all render in one request) share a single
 * seeding pass so multi-row tables are never duplicated.
 */
export function ensureSeeded(): Promise<void> {
  if (!seedingPromise) {
    seedingPromise = runSeed().finally(() => {
      seedingPromise = null;
    });
  }
  return seedingPromise;
}

async function runSeed(): Promise<void> {
  try {
    const [{ value: settingsCount }] = await db.select({ value: count() }).from(settings);
    if ((settingsCount ?? 0) > 0) return;

    // --- Admin (single account) ---------------------------------------
    const existingAdmin = await db.select({ value: count() }).from(admins);
    if ((existingAdmin[0]?.value ?? 0) === 0) {
      const passwordHash = await hashPassword("admin1234");
      await db
        .insert(admins)
        .values({
          username: "admin",
          email: "admin@thumbnail.studio",
          name: "Studio Admin",
          passwordHash,
          role: "admin",
        })
        .onConflictDoNothing();
    }

    // --- Hero ---------------------------------------------------------
    await db
      .insert(hero)
      .values({
        badge: "YouTube Thumbnail Specialist",
        titleLine1: "Professional",
        titleLine2: "YouTube",
        titleHighlight: "Thumbnail Designer",
        description:
          "I craft scroll-stopping YouTube thumbnails engineered for clicks. Six years, 10,000+ thumbnails, and a relentless obsession with CTR, composition and color psychology that turns impressions into views.",
        ctaPrimaryLabel: "View Portfolio",
        ctaPrimaryHref: "#portfolio",
        ctaSecondaryLabel: "Contact Me",
        ctaSecondaryHref: "#contact",
        profileImage: "/images/profile.jpg",
        showStars: true,
        starsRating: 5,
        starsLabel: "Trusted by creators worldwide",
        floatingCards: [
          { label: "Thumbnails Delivered", value: "10K+" },
          { label: "Average CTR", value: "58%" },
          { label: "Years Experience", value: "6+" },
        ],
        glowStrength: 45,
        mouseEffects: true,
      })
      .onConflictDoNothing();

    // --- About --------------------------------------------------------
    await db
      .insert(about)
      .values({
        heading: "Designing thumbnails that earn the click.",
        bio: "I'm a dedicated YouTube thumbnail designer who treats every frame like a movie poster. My process blends audience psychology, bold composition and pixel-perfect retouching to maximise click-through rate. I've partnered with creators across gaming, tech, finance and lifestyle — and I obsess over the small details that make a thumbnail impossible to scroll past.",
        image: "/images/profile.jpg",
        skills: [
          { name: "CTR Optimization", level: 96 },
          { name: "Composition", level: 92 },
          { name: "Typography", level: 90 },
          { name: "Photoshop", level: 98 },
          { name: "Color Psychology", level: 88 },
        ],
      })
      .onConflictDoNothing();

    // --- Statistics ---------------------------------------------------
    await db
      .insert(statistics)
      .values({
        heading: "Numbers that speak louder than words",
        subheading: "Real results from real creators.",
        items: [
          { label: "Thumbnails Designed", value: "10", suffix: "K+" },
          { label: "Years of Experience", value: "6", suffix: "+" },
          { label: "Average CTR Lift", value: "58", suffix: "%" },
          { label: "Happy Creators", value: "320", suffix: "+" },
        ],
      })
      .onConflictDoNothing();

    // --- Workflow -----------------------------------------------------
    await db
      .insert(workflow)
      .values({
        heading: "How I design your thumbnail",
        subheading: "A repeatable process engineered for performance.",
        steps: [
          { title: "Research", description: "I study your channel, audience and competitors to find the angles that earn clicks.", icon: "search" },
          { title: "Concept", description: "Three distinct directions sketched around emotion, contrast and curiosity gaps.", icon: "lightbulb" },
          { title: "Design", description: "High-fidelity composition, retouching and bold typography crafted for impact.", icon: "pen-tool" },
          { title: "Optimization", description: "A/B-ready variants and CTR-tested details for every screen size.", icon: "zap" },
        ],
      })
      .onConflictDoNothing();

    // --- Journey ------------------------------------------------------
    await db
      .insert(journey)
      .values({
        heading: "The journey so far",
        subheading: "From first frame to ten thousand thumbnails.",
        items: [
          { year: "2019", title: "Started Designing", description: "Fell in love with the psychology of the click and started freelancing." },
          { year: "2021", title: "Full-Time Freelancer", description: "Went all-in, partnering with growing creators and small channels." },
          { year: "2023", title: "Agency Projects", description: "Began collaborating with networks and managing thumbnail pipelines." },
          { year: "2025", title: "10K Thumbnails", description: "Crossed ten thousand delivered thumbnails and a 58% average CTR lift." },
        ],
      })
      .onConflictDoNothing();

    // --- Services -----------------------------------------------------
    await db
      .insert(services)
      .values({
        heading: "What I do",
        subheading: "One craft, mastered.",
        title: "YouTube Thumbnail Design",
        description:
          "Premium, click-engineered thumbnails designed to make your videos impossible to scroll past. Every project includes research, multiple concepts, high-fidelity design and A/B-ready variants — all delivered fast and on-brand.",
        features: [
          "Research & competitive analysis",
          "3 unique concept directions",
          "High-fidelity design & retouching",
          "Bold, on-brand typography",
          "A/B-ready variants included",
          "Optimised for mobile & desktop",
          "Unlimited revisions until perfect",
          "Fast turnaround",
        ],
        priceLabel: "Custom Quote",
        ctaLabel: "Start a Project",
        ctaHref: "#contact",
      })
      .onConflictDoNothing();

    // --- Contact ------------------------------------------------------
    await db
      .insert(contact)
      .values({
        heading: "Let's create something bold",
        subheading: "Tell me about your channel and I'll make your next thumbnail impossible to scroll past.",
        email: "hello@thumbnail.studio",
        phone: "+1 (555) 014-2025",
        location: "Remote — Worldwide",
      })
      .onConflictDoNothing();

    // --- Social -------------------------------------------------------
    await db
      .insert(socialLinks)
      .values({
        instagram: "https://instagram.com",
        x: "https://x.com",
        discord: "https://discord.com",
      })
      .onConflictDoNothing();

    // --- Footer -------------------------------------------------------
    await db
      .insert(footer)
      .values({
        heading: "Let's make your next thumbnail impossible to scroll past.",
        description: "Premium YouTube thumbnail design for creators who refuse to be ignored.",
        copyright: "THUMBNAIL.STUDIO",
        quickLinks: [
          { label: "Home", href: "#home" },
          { label: "About", href: "#about" },
          { label: "Portfolio", href: "#portfolio" },
          { label: "Reviews", href: "#reviews" },
          { label: "Contact", href: "#contact" },
        ],
      })
      .onConflictDoNothing();

    // --- Theme --------------------------------------------------------
    await db
      .insert(theme)
      .values({
        primaryColor: "#e11d2e",
        secondaryColor: "#1a1a1f",
        accentColor: "#ff4d5e",
        backgroundColor: "#060608",
        surfaceColor: "#0e0e13",
        textColor: "#f5f5f7",
        mutedColor: "#8a8a96",
        headingFont: "'Space Grotesk', sans-serif",
        bodyFont: "'Inter', sans-serif",
        radius: 16,
        buttonRadius: 999,
        glowStrength: 45,
        gridVisible: true,
        gridOpacity: 0.06,
        animationSpeed: 1,
      })
      .onConflictDoNothing();

    // --- SEO ----------------------------------------------------------
    await db
      .insert(seo)
      .values({
        title: "THUMBNAIL.STUDIO — Professional YouTube Thumbnail Designer",
        description:
          "Premium YouTube thumbnail design engineered for clicks. 10,000+ thumbnails delivered with an obsession for CTR, composition and color psychology.",
        keywords: [
          "youtube thumbnail designer",
          "thumbnail design",
          "youtube thumbnails",
          "click-through rate",
          "thumbnail artist",
        ],
        ogTitle: "Professional YouTube Thumbnail Designer",
        ogDescription: "Scroll-stopping thumbnails engineered for clicks. 10K+ delivered.",
        ogImage: "/images/thumb-1.jpg",
        twitterCard: "summary_large_image",
        twitterTitle: "Professional YouTube Thumbnail Designer",
        twitterDescription: "Scroll-stopping thumbnails engineered for clicks.",
        robots: "index, follow",
        canonical: "",
        favicon: "",
      })
      .onConflictDoNothing();

    // --- Settings -----------------------------------------------------
    await db
      .insert(settings)
      .values({
        siteName: "THUMBNAIL.STUDIO",
        logoText: "THUMBNAIL.STUDIO",
        tagline: "Premium YouTube Thumbnail Design",
        enableLoadingScreen: true,
        enableCustomCursor: true,
        contactEmail: "hello@thumbnail.studio",
      })
      .onConflictDoNothing();

    // --- Backgrounds (one row per section) ----------------------------
    await Promise.all(
      SECTIONS.map((section) =>
        db
          .insert(backgrounds)
          .values({
            section,
            type: "gradient",
            gradient:
              "radial-gradient(1200px 600px at 15% 0%, rgba(225,29,46,0.14), transparent 60%), radial-gradient(900px 500px at 90% 20%, rgba(255,77,94,0.10), transparent 55%)",
            color: "#060608",
            overlay: true,
            overlayColor: "#060608",
            opacity: 0.6,
            grid: true,
            gridOpacity: 0.06,
            particles: false,
            parallax: true,
            animationSpeed: 1,
          })
          .onConflictDoNothing(),
      ),
    );

    // --- Portfolio ----------------------------------------------------
    const portfolioSeed = [
      { title: "Gaming Channel Rebrand", description: "Bold, high-energy thumbnails built for a 1.2M gaming channel.", imageUrl: "/images/thumb-1.jpg", tags: ["Gaming", "Branding"], featured: true, displayOrder: 0 },
      { title: "Tech Review Series", description: "Sleek minimal frames for a fast-growing tech reviewer.", imageUrl: "/images/thumb-2.jpg", tags: ["Tech", "Minimal"], featured: true, displayOrder: 1 },
      { title: "Finance & Crypto", description: "Trust-building, data-driven thumbnails for a finance creator.", imageUrl: "/images/thumb-3.jpg", tags: ["Finance", "Bold"], featured: true, displayOrder: 2 },
      { title: "Fitness Motivation", description: "Explosive energy and contrast for a fitness transformation series.", imageUrl: "/images/thumb-4.jpg", tags: ["Fitness", "Energy"], featured: true, displayOrder: 3 },
      { title: "Music Visual Identity", description: "Vibrant, neon-infused thumbnails for a music channel.", imageUrl: STOCK[0], tags: ["Music", "Vibrant"], featured: false, displayOrder: 4 },
      { title: "Podcast Cover Art", description: "Clean, cinematic frames for a weekly interview podcast.", imageUrl: STOCK[1], tags: ["Podcast", "Clean"], featured: false, displayOrder: 5 },
      { title: "Vlog Lifestyle Pack", description: "Warm, scroll-stopping thumbnails for a daily vlogger.", imageUrl: STOCK[2], tags: ["Vlog", "Lifestyle"], featured: false, displayOrder: 6 },
      { title: "Documentary Series", description: "Story-driven, cinematic thumbnails for a long-form channel.", imageUrl: STOCK[3], tags: ["Story", "Cinematic"], featured: false, displayOrder: 7 },
      { title: "Reaction Pack", description: "Expressive, high-contrast thumbnails built for reactions.", imageUrl: STOCK[4], tags: ["Reaction", "Bold"], featured: false, displayOrder: 8 },
      { title: "Education Series", description: "Clear, friendly thumbnails for an edtech channel.", imageUrl: STOCK[5], tags: ["Education", "Clean"], featured: false, displayOrder: 9 },
    ];
    await db.insert(portfolio).values(portfolioSeed).onConflictDoNothing();

    // --- Testimonials -------------------------------------------------
    await db
      .insert(testimonials)
      .values([
        { name: "Marcus Lee", role: "Gaming Creator — 1.2M subs", avatar: "https://i.pravatar.cc/150?img=12", content: "My CTR jumped by 41% in the first month. The thumbnails are genuinely impossible to scroll past.", rating: 5, displayOrder: 0 },
        { name: "Aisha Rahman", role: "Tech YouTuber", avatar: "https://i.pravatar.cc/150?img=47", content: "Best investment I've made for my channel. Fast, professional and the results speak for themselves.", rating: 5, displayOrder: 1 },
        { name: "Diego Santos", role: "Finance Channel", avatar: "https://i.pravatar.cc/150?img=33", content: "Understands the psychology of the click better than anyone I've worked with. Highly recommended.", rating: 5, displayOrder: 2 },
        { name: "Priya Nair", role: "Lifestyle Vlogger", avatar: "https://i.pravatar.cc/150?img=45", content: "Beautiful work, delivered on time, every time. My channel finally looks premium.", rating: 5, displayOrder: 3 },
        { name: "Tom Becker", role: "Podcast Host", avatar: "https://i.pravatar.cc/150?img=15", content: "Turned my podcast into a brand. The consistency across episodes is incredible.", rating: 5, displayOrder: 4 },
      ])
      .onConflictDoNothing();

    // --- Media library (references to seeded assets) ------------------
    await db
      .insert(media)
      .values([
        { url: "/images/profile.jpg", publicId: "local/profile", alt: "Profile portrait", folder: "profile", width: 1024, height: 1024 },
        { url: "/images/thumb-1.jpg", publicId: "local/thumb-1", alt: "Gaming thumbnail", folder: "portfolio", width: 1280, height: 720 },
        { url: "/images/thumb-2.jpg", publicId: "local/thumb-2", alt: "Tech thumbnail", folder: "portfolio", width: 1280, height: 720 },
        { url: "/images/thumb-3.jpg", publicId: "local/thumb-3", alt: "Finance thumbnail", folder: "portfolio", width: 1280, height: 720 },
        { url: "/images/thumb-4.jpg", publicId: "local/thumb-4", alt: "Fitness thumbnail", folder: "portfolio", width: 1280, height: 720 },
      ])
      .onConflictDoNothing();
  } catch (err) {
    // Seeding must never crash the request — degraded defaults are returned
    // by the repository layer instead.
    console.error("[seed] failed:", err);
  }
}

/** Count published portfolio items (used in stats). */
export async function publishedPortfolioCount(): Promise<number> {
  try {
    const [row] = await db
      .select({ value: count() })
      .from(portfolio)
      .where(eq(portfolio.published, true));
    return row?.value ?? 0;
  } catch {
    return 0;
  }
}

export const seedSections = SECTIONS;

// Keep sql import referenced for future raw queries.
void sql;
