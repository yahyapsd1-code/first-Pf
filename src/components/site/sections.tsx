"use client";

import { animate, AnimatePresence, motion, useInView } from "framer-motion";
import {
  ArrowRight,
  Check,
  Lightbulb,
  Mail,
  MapPin,
  PenTool,
  Phone,
  Quote,
  Search,
  Send,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GlassCard, Reveal, Section, SectionBackground, SectionHeading, Stars } from "./primitives";
import { apiFetch, primeCsrf } from "@/lib/client";
import { cn } from "@/utils";
import type {
  About,
  Background,
  Contact as ContactType,
  Footer as FooterType,
  Journey,
  Service,
  Setting,
  SocialLink,
  Statistics,
  Testimonial,
  Workflow,
} from "@/db/schema";

/* ------------------------------------------------------------------ */
/*  About                                                             */
/* ------------------------------------------------------------------ */

export function AboutSection({ about, background }: { about?: About; background?: Background | null }) {
  const skills = about?.skills ?? [];
  return (
    <Section id="about" background={background}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            eyebrow="About Me"
            title={about?.heading ?? "Designing thumbnails that earn the click."}
          />
          <Reveal delay={0.1}>
            <p className="text-muted mt-6 max-w-xl text-base leading-relaxed sm:text-lg">{about?.bio}</p>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <GlassCard hover={false} className="p-7">
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-widest text-[var(--c-muted)]">
              Core Skills
            </h3>
            <div className="space-y-5">
              {skills.map((skill, i) => (
                <SkillBar key={skill.name} name={skill.name} level={skill.level} delay={i * 0.08} />
              ))}
              {skills.length === 0 && <p className="text-muted text-sm">No skills yet.</p>}
            </div>
          </GlassCard>
        </Reveal>
      </div>
    </Section>
  );
}

function SkillBar({ name, level, delay }: { name: string; level: number; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });
  return (
    <div ref={ref}>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium">{name}</span>
        <span className="text-muted tabular-nums">{level}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/8">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[var(--c-primary)] to-[var(--c-accent)]"
          initial={{ width: 0 }}
          animate={inView ? { width: `${level}%` } : { width: 0 }}
          transition={{ duration: 1.1, delay, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Statistics                                                        */
/* ------------------------------------------------------------------ */

export function StatisticsSection({ statistics, background }: { statistics?: Statistics; background?: Background | null }) {
  const items = statistics?.items ?? [];
  return (
    <Section id="statistics" background={background}>
      <SectionHeading
        eyebrow={statistics?.heading ?? "By The Numbers"}
        title={statistics?.subheading ?? "Numbers that speak louder than words"}
      />
      <div className="mt-14 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {items.map((s, i) => (
          <Reveal key={s.label + i} delay={i * 0.08}>
            <GlassCard className="p-6 text-center">
              <div className="text-gradient text-4xl font-bold sm:text-5xl">
                <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </div>
              <div className="text-muted mt-2 text-sm">{s.label}</div>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Counter({ value, prefix = "", suffix = "" }: { value: string; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const target = parseFloat(value);
    if (Number.isNaN(target)) return;
    const controls = animate(0, target, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [inView, value]);
  const rounded = value.includes(".") ? Math.round(display * 10) / 10 : Math.round(display);
  return (
    <span ref={ref}>
      {prefix}
      {rounded}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Workflow                                                          */
/* ------------------------------------------------------------------ */

const ICONS: Record<string, typeof Search> = {
  search: Search,
  lightbulb: Lightbulb,
  "pen-tool": PenTool,
  zap: Zap,
};

export function WorkflowSection({ workflow, background }: { workflow?: Workflow; background?: Background | null }) {
  const steps = workflow?.steps ?? [];
  return (
    <Section id="workflow" background={background}>
      <SectionHeading eyebrow="Process" title={workflow?.heading ?? "How I design your thumbnail"} subtitle={workflow?.subheading} />
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => {
          const Icon = ICONS[step.icon] ?? Zap;
          return (
            <Reveal key={step.title + i} delay={i * 0.08}>
              <GlassCard className="group h-full p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--c-primary)] to-[var(--c-accent)] text-white shadow-lg">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-5xl font-bold text-white/5 transition-colors group-hover:text-white/10">0{i + 1}</span>
                </div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="text-muted mt-2 text-sm leading-relaxed">{step.description}</p>
              </GlassCard>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Journey                                                           */
/* ------------------------------------------------------------------ */

export function JourneySection({ journey, background }: { journey?: Journey; background?: Background | null }) {
  const items = journey?.items ?? [];
  return (
    <Section id="journey" background={background}>
      <SectionHeading eyebrow="Timeline" title={journey?.heading ?? "My Journey"} subtitle={journey?.subheading} />
      <div className="relative mx-auto mt-16 max-w-3xl">
        <div className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-[var(--c-primary)] via-[var(--c-accent)]/40 to-transparent md:left-1/2 md:-translate-x-1/2" />
        <div className="space-y-10">
          {items.map((item, i) => (
            <div
              key={item.year + i}
              className={cn(
                "relative pl-12 md:w-1/2 md:pl-0",
                i % 2 === 0 ? "md:ml-auto md:pl-12" : "md:pr-12 md:text-right",
              )}
            >
              <span className="absolute left-4 top-1.5 z-10 h-3 w-3 -translate-x-1/2 rounded-full bg-[var(--c-accent)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--c-primary)_30%,transparent)] md:left-0" />
              <Reveal>
                <GlassCard hover={false} className="p-5">
                  <div className="text-gradient text-sm font-bold">{item.year}</div>
                  <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
                  <p className="text-muted mt-1 text-sm">{item.description}</p>
                </GlassCard>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Services (single premium card)                                    */
/* ------------------------------------------------------------------ */

export function ServicesSection({ services, background }: { services?: Service; background?: Background | null }) {
  const features = services?.features ?? [];
  return (
    <Section id="services" background={background}>
      <SectionHeading eyebrow="Services" title={services?.heading ?? "What I Do"} subtitle={services?.subheading} />
      <Reveal delay={0.1}>
        <div className="mt-12">
          <div className="gradient-border glow-soft overflow-hidden rounded-[var(--radius)]">
            <div className="grid gap-8 p-8 md:grid-cols-[1.1fr_1fr] md:p-12">
              <div>
                <span className="chip mb-5">{services?.priceLabel ?? "Custom Quote"}</span>
                <h3 className="text-3xl font-bold sm:text-4xl">{services?.title ?? "YouTube Thumbnail Design"}</h3>
                <p className="text-muted mt-4 leading-relaxed">{services?.description}</p>
                <a href={services?.ctaHref ?? "#contact"} className="btn btn-primary mt-7">
                  {services?.ctaLabel ?? "Start a Project"}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-white/4 p-3.5">
                    <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[var(--c-primary)]/20 text-[var(--c-accent)]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="text-sm">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Reviews (infinite marquee)                                        */
/* ------------------------------------------------------------------ */

export function ReviewsSection({ testimonials, background }: { testimonials?: Testimonial[]; background?: Background | null }) {
  const items = testimonials ?? [];
  if (items.length === 0) return null;
  const half = Math.ceil(items.length / 2);
  const row1 = items.slice(0, half);
  const row2 = items.slice(half);
  return (
    <Section id="reviews" background={background}>
      <SectionHeading eyebrow="Reviews" title="Loved by creators worldwide" subtitle="Real words from real channels I've partnered with." />
      <div className="mt-14 space-y-5 overflow-hidden">
        <MarqueeRow items={row1} />
        {row2.length > 0 && <MarqueeRow items={row2} reverse />}
      </div>
    </Section>
  );
}

function MarqueeRow({ items, reverse = false }: { items: Testimonial[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
      <div className={cn("marquee marquee-pause group-hover:[animation-play-state:paused]", reverse ? "animate-marquee-rev" : "animate-marquee")}>
        {doubled.map((t, i) => (
          <TestimonialCard key={i} t={t} />
        ))}
      </div>
    </div>
  );
}

function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <div className="glass mx-3 w-[320px] flex-none rounded-2xl p-6 sm:w-[380px]">
      <div className="mb-3 flex items-center justify-between">
        <Stars rating={t.rating} />
        <Quote className="h-5 w-5 text-[var(--c-primary)]/40" />
      </div>
      <p className="text-sm leading-relaxed text-white/90">“{t.content}”</p>
      <div className="mt-5 flex items-center gap-3">
        <img src={t.avatar || `https://i.pravatar.cc/80?u=${encodeURIComponent(t.name)}`} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
        <div>
          <div className="text-sm font-semibold">{t.name}</div>
          <div className="text-muted text-xs">{t.role}</div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Social                                                            */
/* ------------------------------------------------------------------ */

export function SocialSection({ social, background }: { social?: SocialLink; background?: Background | null }) {
  const links = [
    { name: "Instagram", href: social?.instagram ?? "#", icon: <InstagramIcon className="h-6 w-6" /> },
    { name: "X", href: social?.x ?? "#", icon: <XIcon /> },
    { name: "Discord", href: social?.discord ?? "#", icon: <DiscordIcon /> },
  ];
  return (
    <Section id="social" background={background}>
      <SectionHeading eyebrow="Connect" title="Let's stay in touch" subtitle="Follow along or slide into the DMs." />
      <div className="mt-12 flex flex-wrap items-center justify-center gap-5">
        {links.map((l) => (
          <Reveal key={l.name}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="glass card-hover group flex h-28 w-28 flex-col items-center justify-center gap-2 rounded-2xl"
            >
              <span className="text-[var(--c-accent)] transition-transform duration-300 group-hover:scale-110">{l.icon}</span>
              <span className="text-sm font-medium">{l.name}</span>
            </a>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function InstagramIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817-5.967 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127c-.598.349-1.22.645-1.873.891a.076.076 0 0 0-.04.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.056c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.028zM8.02 15.331c-1.182 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Contact                                                           */
/* ------------------------------------------------------------------ */

export function ContactSection({ contact, background }: { contact?: ContactType; background?: Background | null }) {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  useEffect(() => {
    void primeCsrf();
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("loading");
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch("/api/messages", {
        method: "POST",
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          subject: fd.get("subject"),
          message: fd.get("message"),
        }),
      });
      setState("success");
      e.currentTarget.reset();
    } catch (err) {
      setState("error");
    }
  };

  return (
    <Section id="contact" background={background}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading align="left" eyebrow="Contact" title={contact?.heading ?? "Let's create something bold"} subtitle={contact?.subheading} />
          <div className="mt-8 space-y-4">
            {contact?.email && <InfoRow icon={<Mail className="h-5 w-5" />} label={contact.email} />}
            {contact?.phone && <InfoRow icon={<Phone className="h-5 w-5" />} label={contact.phone} />}
            {contact?.location && <InfoRow icon={<MapPin className="h-5 w-5" />} label={contact.location} />}
          </div>
        </div>

        <Reveal delay={0.1}>
          <GlassCard hover={false} className="p-7">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field name="name" label="Name" required />
                <Field name="email" label="Email" type="email" required />
              </div>
              <Field name="subject" label="Subject" />
              <div>
                <label className="lbl">Message</label>
                <textarea name="message" required rows={5} className="field resize-none" placeholder="Tell me about your channel…" />
              </div>
              <button type="submit" disabled={state === "loading"} className="btn btn-primary w-full justify-center">
                {state === "loading" ? "Sending…" : "Send Message"}
                <Send className="h-4 w-4" />
              </button>
              <AnimatePresence>
                {state === "success" && (
                  <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-center text-sm text-emerald-400">
                    Thanks! Your message has been sent.
                  </motion.p>
                )}
                {state === "error" && (
                  <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-center text-sm text-[var(--c-primary)]">
                    Something went wrong. Please try again.
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </GlassCard>
        </Reveal>
      </div>
    </Section>
  );
}

function Field({ name, label, type = "text", required }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="lbl">{label}</label>
      <input name={name} type={type} required={required} className="field" placeholder={label} />
    </div>
  );
}

function InfoRow({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--c-primary)]/12 text-[var(--c-accent)]">{icon}</span>
      <span className="text-sm">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                            */
/* ------------------------------------------------------------------ */

export function FooterSection({ footer, social, settings }: { footer?: FooterType; social?: SocialLink; settings?: Setting }) {
  const links = footer?.quickLinks ?? [];
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-white/8 pt-20">
      <SectionBackground background={null} />
      <div className="container-x relative pb-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--c-primary)] to-[var(--c-accent)] font-bold">T</span>
              <span className="font-semibold tracking-wide">{settings?.logoText ?? "THUMBNAIL.STUDIO"}</span>
            </div>
            <h3 className="mt-6 max-w-md text-2xl font-bold leading-snug">{footer?.heading}</h3>
            <p className="text-muted mt-3 max-w-md text-sm">{footer?.description}</p>
            <div className="mt-6 flex gap-3">
              {social?.instagram && <SocialMini href={social.instagram} label="Instagram"><InstagramIcon className="h-4 w-4" /></SocialMini>}
              {social?.x && <SocialMini href={social.x} label="X"><XIcon /></SocialMini>}
              {social?.discord && <SocialMini href={social.discord} label="Discord"><DiscordIcon /></SocialMini>}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-widest text-[var(--c-muted)]">Quick Links</h4>
            <ul className="mt-5 space-y-3">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-white/80 transition-colors hover:text-[var(--c-accent)]">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="divider-line my-8" />
        <div className="flex flex-col items-center justify-between gap-3 text-sm text-muted sm:flex-row">
          <p>© {year} {footer?.copyright || settings?.siteName || "THUMBNAIL.STUDIO"}. All rights reserved.</p>
          <p>Crafted for creators who refuse to be ignored.</p>
        </div>
      </div>
    </footer>
  );
}

function SocialMini({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="glass card-hover flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:text-[var(--c-accent)]">
      {children}
    </a>
  );
}
