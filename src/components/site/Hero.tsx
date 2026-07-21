"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { MagneticButton, Reveal, SectionBackground, Stars, useMouseParallax, useTransform } from "./primitives";
import type { Background, Hero as HeroType } from "@/db/schema";

const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false });

const CARD_POS = [
  { className: "-left-6 top-6 sm:-left-12" },
  { className: "-right-4 top-1/3 sm:-right-10" },
  { className: "-left-4 bottom-8 sm:-left-14" },
];

export function HeroSection({ hero, background }: { hero?: HeroType; background?: Background | null }) {
  const { mx, my } = useMouseParallax(16);
  const cards = hero?.floatingCards ?? [];
  const profile = hero?.profileImage || "/images/profile.jpg";
  const effects = hero?.mouseEffects ?? true;

  const card0X = useTransform(mx, (v) => (effects ? v * 0.6 : 0));
  const card0Y = useTransform(my, (v) => (effects ? v * 0.6 : 0));
  const card1X = useTransform(mx, (v) => (effects ? v * 1.0 : 0));
  const card1Y = useTransform(my, (v) => (effects ? v * 1.0 : 0));
  const card2X = useTransform(mx, (v) => (effects ? v * 1.4 : 0));
  const card2Y = useTransform(my, (v) => (effects ? v * 1.4 : 0));
  const cardX = [card0X, card1X, card2X];
  const cardY = [card0Y, card1Y, card2Y];

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28">
      <SectionBackground background={background} />
      <div className="absolute inset-0 z-0 opacity-90">
        <Hero3D />
      </div>

      <div className="container-x relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          {/* LEFT */}
          <div>
            <Reveal>
              <span className="chip">{hero?.badge ?? "YouTube Thumbnail Specialist"}</span>
            </Reveal>

            <h1 className="mt-6 text-[clamp(2.6rem,7vw,5.2rem)] font-bold leading-[0.98]">
              <Reveal delay={0.05}>
                <span className="block">{hero?.titleLine1 ?? "Professional"}</span>
              </Reveal>
              <Reveal delay={0.12}>
                <span className="block">{hero?.titleLine2 ?? "YouTube"}</span>
              </Reveal>
              <Reveal delay={0.19}>
                <span className="text-gradient block">{hero?.titleHighlight ?? "Thumbnail Designer"}</span>
              </Reveal>
            </h1>

            <Reveal delay={0.28}>
              <p className="text-muted mt-7 max-w-xl text-base leading-relaxed sm:text-lg">
                {hero?.description}
              </p>
            </Reveal>

            <Reveal delay={0.36}>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <MagneticButton href={hero?.ctaPrimaryHref ?? "#portfolio"}>
                  {hero?.ctaPrimaryLabel ?? "View Portfolio"}
                  <Arrow />
                </MagneticButton>
                <MagneticButton variant="ghost" href={hero?.ctaSecondaryHref ?? "#contact"}>
                  {hero?.ctaSecondaryLabel ?? "Contact Me"}
                </MagneticButton>
              </div>
            </Reveal>

            {hero?.showStars !== false && (
              <Reveal delay={0.46}>
                <div className="mt-9 flex items-center gap-3">
                  <Stars rating={hero?.starsRating ?? 5} />
                  <span className="text-muted text-sm">{hero?.starsLabel ?? "Trusted by creators worldwide"}</span>
                </div>
              </Reveal>
            )}
          </div>

          {/* RIGHT */}
          <div className="relative mx-auto hidden w-full max-w-md sm:block">
            <motion.div
              style={{ x: effects ? mx : 0, y: effects ? my : 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              className="animate-float relative"
            >
              <div className="gradient-border glow-soft relative overflow-hidden rounded-[28px] p-2">
                <div className="relative overflow-hidden rounded-[22px]">
                  <img
                    src={profile}
                    alt="Profile"
                    className="aspect-[4/5] w-full object-cover"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--c-bg)] via-transparent to-transparent" />
                </div>
              </div>

              {cards.slice(0, 3).map((card, i) => {
                const pos = CARD_POS[i] ?? CARD_POS[0]!;
                return (
                  <motion.div
                    key={i}
                    className={`glass-strong glow-soft absolute ${pos.className} rounded-2xl px-4 py-3`}
                    style={{ x: cardX[i] ?? cardX[0]!, y: cardY[i] ?? cardY[0]! }}
                    transition={{ type: "spring", stiffness: 110, damping: 14 }}
                  >
                    <div className="text-gradient text-xl font-bold leading-none sm:text-2xl">{card.value}</div>
                    <div className="text-muted mt-1 text-[0.7rem] uppercase tracking-wide">{card.label}</div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
        <div className="flex h-9 w-5 items-start justify-center rounded-full border border-white/15 p-1">
          <motion.span
            className="h-2 w-1 rounded-full bg-[var(--c-accent)]"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </div>
      </div>
    </section>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
