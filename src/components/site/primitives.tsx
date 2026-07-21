"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/utils";
import type { Background } from "@/db/schema";

/* ------------------------------------------------------------------ */
/*  Reveal — scroll triggered entrance                                */
/* ------------------------------------------------------------------ */

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: "-12% 0px -12% 0px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } },
};

/* ------------------------------------------------------------------ */
/*  Glass card                                                        */
/* ------------------------------------------------------------------ */

export function GlassCard({
  children,
  className,
  hover = true,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div className={cn("glass rounded-[var(--radius)] card-hover", hover && "card-hover", className)}>{children}</div>
  );
}

/* ------------------------------------------------------------------ */
/*  Badge / headings                                                  */
/* ------------------------------------------------------------------ */

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("chip", className)}>{children}</span>;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "text-left")}>
      {eyebrow && (
        <Reveal>
          <span className="chip mb-4 inline-flex">{eyebrow}</span>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h2 className="text-3xl font-bold leading-[1.08] sm:text-4xl md:text-5xl">{title}</h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.1}>
          <p className="text-muted mt-4 text-base sm:text-lg">{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Stars                                                             */
/* ------------------------------------------------------------------ */

export function Stars({ rating = 5, className }: { rating?: number; className?: string }) {
  return (
    <div className={cn("inline-flex gap-0.5", className)} aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={cn("h-4 w-4", i < rating ? "text-[var(--c-primary)]" : "text-white/15")}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 15.9 4.8 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Magnetic button                                                   */
/* ------------------------------------------------------------------ */

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 18 });
  const sy = useSpring(y, { stiffness: 250, damping: 18 });

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    x.set(((e.clientX - r.left) / r.width - 0.5) * 16);
    y.set(((e.clientY - r.top) / r.height - 0.5) * 16);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const cls = cn("btn", variant === "primary" ? "btn-primary" : "btn-ghost", className);
  const content = (
    <motion.span style={{ x: sx, y: sy }} className="inline-flex items-center gap-2">
      {children}
    </motion.span>
  );
  if (href) {
    return (
      <motion.a ref={ref} href={href} className={cls} onMouseMove={onMove} onMouseLeave={reset} data-cursor="hover">
        {content}
      </motion.a>
    );
  }
  return (
    <motion.button
      type="button"
      ref={ref}
      onClick={onClick}
      className={cls}
      onMouseMove={onMove}
      onMouseLeave={reset}
      data-cursor="hover"
    >
      {content}
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/*  Section background system                                         */
/* ------------------------------------------------------------------ */

export const DEFAULT_BACKGROUND: Background = {
  id: "default",
  section: "default",
  type: "gradient",
  desktopUrl: "",
  desktopPublicId: null,
  mobileUrl: "",
  mobilePublicId: null,
  gradient:
    "radial-gradient(1100px 600px at 15% 0%, color-mix(in srgb, var(--c-primary) 16%, transparent), transparent 60%), radial-gradient(900px 500px at 90% 20%, color-mix(in srgb, var(--c-accent) 12%, transparent), transparent 55%)",
  color: "#060608",
  overlay: true,
  overlayColor: "#060608",
  opacity: 0.55,
  blur: 0,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  grid: true,
  gridOpacity: 0.06,
  particles: false,
  parallax: true,
  animationSpeed: 1,
  updatedAt: new Date(),
};

export function SectionBackground({ background }: { background?: Background | null }) {
  const bg = background ?? DEFAULT_BACKGROUND;
  const filter = `blur(${bg.blur}px) brightness(${bg.brightness}%) contrast(${bg.contrast}%) saturate(${bg.saturation}%)`;

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* base color */}
      <div className="absolute inset-0" style={{ background: bg.color }} />

      {bg.type === "gradient" && bg.gradient && (
        <div className="absolute inset-0" style={{ background: bg.gradient }} />
      )}
      {bg.type === "color" && <div className="absolute inset-0" style={{ background: bg.color }} />}

      {bg.type === "image" && (
        <>
          {bg.desktopUrl && (
            <div
              className="absolute inset-0 hidden bg-cover bg-center md:block"
              style={{ backgroundImage: `url(${bg.desktopUrl})`, filter }}
            />
          )}
          {bg.mobileUrl && (
            <div
              className="absolute inset-0 bg-cover bg-center md:hidden"
              style={{ backgroundImage: `url(${bg.mobileUrl || bg.desktopUrl})`, filter }}
            />
          )}
        </>
      )}

      {bg.type === "video" && bg.desktopUrl && (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={bg.desktopUrl}
          autoPlay
          muted
          loop
          playsInline
          style={{ filter }}
        />
      )}

      {/* overlay */}
      {bg.overlay && (
        <div
          className="absolute inset-0"
          style={{ background: bg.overlayColor, opacity: bg.opacity }}
        />
      )}

      {/* grid */}
      {bg.grid && <div className="grid-overlay absolute inset-0" style={{ ["--grid-opacity" as string]: bg.gridOpacity }} />}

      {/* glow blobs */}
      <div className="animate-pulse-glow absolute -left-20 top-10 h-72 w-72 rounded-full bg-[var(--c-primary)]/20 blur-[120px]" />
      <div className="animate-pulse-glow absolute right-0 top-1/3 h-80 w-80 rounded-full bg-[var(--c-accent)]/12 blur-[140px]" />

      {/* noise */}
      <div className="noise absolute inset-0" />
    </div>
  );
}

export function Section({
  id,
  background,
  children,
  className,
}: {
  id?: string;
  background?: Background | null;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("section", className)}>
      <SectionBackground background={background} />
      <div className="container-x relative">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Custom cursor                                                     */
/* ------------------------------------------------------------------ */

const CursorContext = createContext<{ hovering: boolean }>({ hovering: false });

export function CustomCursor({ enabled = true }: { enabled?: boolean }) {
  const [active, setActive] = useState(false);
  const ringX = useMotionValue(-100);
  const ringY = useMotionValue(-100);
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const ringSX = useSpring(ringX, { stiffness: 220, damping: 26, mass: 0.6 });
  const ringSY = useSpring(ringY, { stiffness: 220, damping: 26, mass: 0.6 });
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;
    setActive(true);
    document.documentElement.classList.add("cursor-none");

    const move = (e: MouseEvent) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      ringX.set(e.clientX);
      ringY.set(e.clientY);
      const t = e.target as HTMLElement | null;
      const interactive = !!t?.closest("a,button,[data-cursor],input,textarea,select,label");
      setHover(interactive);
    };
    window.addEventListener("mousemove", move);
    return () => {
      window.removeEventListener("mousemove", move);
      document.documentElement.classList.remove("cursor-none");
    };
  }, [enabled, dotX, dotY, ringX, ringY]);

  if (!active) return null;
  return (
    <CursorContext.Provider value={{ hovering: hover }}>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block"
        style={{ x: ringSX, y: ringSY }}
      >
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2 rounded-full border"
          animate={{
            width: hover ? 46 : 30,
            height: hover ? 46 : 30,
            borderColor: hover ? "var(--c-accent)" : "color-mix(in srgb, var(--c-primary) 70%, transparent)",
          }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        />
      </motion.div>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--c-accent)] md:block"
        style={{ x: dotX, y: dotY }}
      />
    </CursorContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Scroll progress                                                   */
/* ------------------------------------------------------------------ */

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  return (
    <motion.div
      className="fixed left-0 top-0 z-[9998] h-[3px] w-full origin-left bg-gradient-to-r from-[var(--c-primary)] to-[var(--c-accent)]"
      style={{ scaleX }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Loading screen                                                    */
/* ------------------------------------------------------------------ */

export function LoadingScreen({ enabled = true }: { enabled?: boolean }) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const onDashboard = typeof window !== "undefined" && window.location.pathname.startsWith("/dashboard");

  useEffect(() => {
    if (!enabled || onDashboard) {
      setDone(true);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(100, ((now - start) / 1400) * 100);
      setProgress(Math.round(p));
      if (p < 100) raf = requestAnimationFrame(tick);
      else setTimeout(() => setDone(true), 350);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, onDashboard]);

  if (done) return null;
  return (
    <motion.div
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[var(--c-bg)]"
      initial={{ opacity: 1 }}
      animate={{ opacity: done ? 0 : 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="noise absolute inset-0" />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative mb-8"
      >
        <div className="text-gradient text-2xl font-bold tracking-[0.3em] sm:text-3xl">THUMBNAIL</div>
        <div className="text-muted -mt-1 text-center text-[0.6rem] tracking-[0.5em]">STUDIO</div>
      </motion.div>
      <div className="h-[2px] w-44 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full bg-gradient-to-r from-[var(--c-primary)] to-[var(--c-accent)]"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-muted mt-3 text-xs tabular-nums">{progress}%</div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Parallax hook                                                     */
/* ------------------------------------------------------------------ */

export function useMouseParallax(strength = 20) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mx.set(((e.clientX - cx) / cx) * strength);
      my.set(((e.clientY - cy) / cy) * strength);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my, strength]);
  return { mx, my };
}

export { useTransform };
