import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import { getPublicContent } from "@/lib/repo";
import { CustomCursor, LoadingScreen, ScrollProgress } from "@/components/site/primitives";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading-loaded",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body-loaded",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPublicContent();
  const base: Metadata = {
    title: { default: "THUMBNAIL.STUDIO — Professional YouTube Thumbnail Designer", template: "%s · THUMBNAIL.STUDIO" },
    description:
      "Premium YouTube thumbnail design engineered for clicks. 10,000+ thumbnails delivered with an obsession for CTR, composition and color psychology.",
    keywords: [
      "youtube thumbnail designer",
      "thumbnail design",
      "youtube thumbnails",
      "click-through rate",
      "thumbnail artist",
    ],
    authors: [{ name: "THUMBNAIL.STUDIO" }],
    openGraph: {
      title: "Professional YouTube Thumbnail Designer",
      description: "Scroll-stopping thumbnails engineered for clicks.",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
  if (!seo) return base;
  return {
    ...base,
    title: seo.title || base.title,
    description: seo.description || base.description,
    keywords: seo.keywords,
    openGraph: {
      title: seo.ogTitle || base.openGraph?.title,
      description: seo.ogDescription || base.openGraph?.description,
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
      type: "website",
    },
    twitter: {
      card: seo.twitterCard === "summary_large_image" ? "summary_large_image" : "summary",
      title: seo.twitterTitle || undefined,
      description: seo.twitterDescription || undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#060608",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getPublicContent();
  const theme = content.theme;
  const seo = content.seo;

  const themeCss = theme
    ? `:root{--c-primary:${theme.primaryColor};--c-accent:${theme.accentColor};--c-secondary:${theme.secondaryColor};--c-bg:${theme.backgroundColor};--c-surface:${theme.surfaceColor};--c-fg:${theme.textColor};--c-muted:${theme.mutedColor};--radius:${theme.radius}px;--btn-radius:${theme.buttonRadius}px;--glow:${theme.glowStrength};--grid-opacity:${theme.gridOpacity};--anim:${theme.animationSpeed};}`
    : "";

  void seo;

  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `
            :root{--font-heading:var(--font-heading-loaded),'Space Grotesk',sans-serif;--font-body:var(--font-body-loaded),'Inter',sans-serif;}
            ${themeCss}
          `,
          }}
        />
        {seo?.favicon && <link rel="icon" href={seo.favicon} />}
      </head>
      <body className="antialiased" suppressHydrationWarning>
        {children}
        <CustomCursor enabled={content.settings?.enableCustomCursor ?? true} />
        <LoadingScreen enabled={content.settings?.enableLoadingScreen ?? true} />
        <ScrollProgress />
      </body>
    </html>
  );
}
