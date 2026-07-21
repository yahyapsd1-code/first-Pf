"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Reveal, Section, SectionHeading } from "./primitives";
import type { Background, PortfolioItem } from "@/db/schema";
import { cn } from "@/utils";

const ROWS = 4;

export function PortfolioWall({ items, background }: { items?: PortfolioItem[]; background?: Background | null }) {
  const list = items ?? [];
  const [active, setActive] = useState<number | null>(null);

  const rows = Array.from({ length: ROWS }, (_, i) => {
    const chunk = list.filter((_, idx) => idx % ROWS === i);
    return chunk.length ? chunk : list;
  });

  const close = useCallback(() => setActive(null), []);
  const next = useCallback(
    () => setActive((p) => (p === null ? p : (p + 1) % list.length)),
    [list.length],
  );
  const prev = useCallback(
    () => setActive((p) => (p === null ? p : (p - 1 + list.length) % list.length)),
    [list.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active, close, next, prev]);

  return (
    <Section id="portfolio" background={background}>
      <SectionHeading
        eyebrow="Portfolio"
        title="The Thumbnail Wall"
        subtitle="A continuous reel of scroll-stopping designs. Hover to pause — click to explore."
      />

      {list.length === 0 ? (
        <Reveal>
          <div className="mt-14 grid place-items-center rounded-3xl border border-dashed border-white/10 py-24 text-center">
            <p className="text-muted">Portfolio projects will appear here once published.</p>
          </div>
        </Reveal>
      ) : (
        <div className="mt-12 space-y-3 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_6%,#000_94%,transparent)]">
          {rows.map((row, r) => (
            <div key={r} className="group relative overflow-hidden">
              <div className={cn("marquee marquee-pause group-hover:[animation-play-state:paused]", r % 2 === 0 ? "animate-marquee" : "animate-marquee-rev")}>
                {[...row, ...row].map((item, i) => (
                  <ThumbCard key={`${item.id}-${i}`} item={item} onOpen={() => {
                    const idx = list.findIndex((x) => x.id === item.id);
                    if (idx >= 0) setActive(idx);
                  }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen preview */}
      <AnimatePresence>
        {active !== null && list[active] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-8"
          >
            <div className="absolute inset-0 bg-black/85 backdrop-blur-xl" onClick={close} />
            <button onClick={close} className="glass absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
            <button onClick={prev} className="glass absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full sm:left-6" aria-label="Previous">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button onClick={next} className="glass absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full sm:right-6" aria-label="Next">
              <ArrowRight className="h-5 w-5" />
            </button>

            <motion.div
              key={list[active]!.id}
              initial={{ scale: 0.94, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 26 }}
              className="glass-strong relative w-full max-w-5xl overflow-hidden rounded-3xl"
            >
              <div className="grid md:grid-cols-[1.6fr_1fr]">
                <div className="relative aspect-video bg-black">
                  <img src={list[active]!.imageUrl} alt={list[active]!.title} className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-9">
                  <div className="mb-4 flex flex-wrap gap-2">
                    {list[active]!.tags.map((t) => (
                      <span key={t} className="chip">{t}</span>
                    ))}
                  </div>
                  <h3 className="text-2xl font-bold sm:text-3xl">{list[active]!.title}</h3>
                  <p className="text-muted mt-3 leading-relaxed">{list[active]!.description}</p>
                  <div className="mt-6 flex items-center gap-2 text-xs text-muted">
                    <Eye className="h-4 w-4" /> {list[active]!.views.toLocaleString()} views
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}

function ThumbCard({ item, onOpen }: { item: PortfolioItem; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="group/card relative mx-1.5 aspect-video w-[260px] flex-none overflow-hidden rounded-xl border border-white/8 sm:w-[340px]"
    >
      <img
        src={item.imageUrl}
        alt={item.title}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover/card:opacity-100" />
      <div className="absolute inset-0 border-2 border-[var(--c-primary)]/0 transition-all duration-300 group-hover/card:rounded-xl group-hover/card:border-[var(--c-primary)]/60" />
      <div className="absolute inset-x-0 bottom-0 translate-y-3 p-4 text-left opacity-0 transition-all duration-300 group-hover/card:translate-y-0 group-hover/card:opacity-100">
        <h3 className="text-sm font-semibold text-white">{item.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-white/70">{item.description}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--c-accent)]">
          View Project <Eye className="h-3 w-3" />
        </span>
      </div>
    </button>
  );
}
