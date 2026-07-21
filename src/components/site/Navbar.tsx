"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { apiFetch, primeCsrf } from "@/lib/client";
import { cn } from "@/utils";

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
];

export function Navbar({ logoText = "THUMBNAIL.STUDIO" }: { logoText?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [active, setActive] = useState("#home");
  const clicks = useRef<number[]>([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = LINKS.map((l) => l.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleLogoClick = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 2000), now];
    if (clicks.current.length >= 3) {
      clicks.current = [];
      void primeCsrf();
      setLoginOpen(true);
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        className="fixed inset-x-0 top-3 z-[100] flex justify-center px-3"
      >
        <nav
          className={cn(
            "flex w-full max-w-5xl items-center justify-between gap-4 rounded-full border px-3 py-2 transition-all duration-300 sm:px-4",
            scrolled ? "glass-strong border-white/10 shadow-lg" : "border-transparent bg-transparent",
          )}
        >
          <button
            onClick={handleLogoClick}
            className="group flex items-center gap-2 pl-1 select-none"
            aria-label="Logo"
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--c-primary)] to-[var(--c-accent)] text-sm font-bold">
              T
              <span className="absolute inset-0 rounded-lg bg-[var(--c-primary)] opacity-40 blur-md transition-opacity group-hover:opacity-70" />
            </span>
            <span className="text-sm font-semibold tracking-wide">{logoText}</span>
          </button>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm transition-colors",
                  active === l.href ? "text-white" : "text-muted hover:text-white",
                )}
              >
                {active === l.href && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-full bg-white/8"
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                  />
                )}
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <a href="#contact" className="btn btn-primary hidden text-sm sm:inline-flex">
              Let&apos;s Talk
            </a>
            <button
              onClick={() => setOpen((v) => !v)}
              className="glass flex h-10 w-10 items-center justify-center rounded-full md:hidden"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99] flex flex-col items-center justify-center gap-6 bg-[var(--c-bg)]/95 backdrop-blur-xl md:hidden"
          >
            {LINKS.map((l, i) => (
              <motion.a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="text-3xl font-semibold"
              >
                {l.label}
              </motion.a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary mt-4">
              Let&apos;s Talk
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}

function LoginModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/api/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      onClose();
      if (pathname.startsWith("/dashboard")) router.refresh();
      else router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
          <motion.form
            onSubmit={submit}
            initial={{ scale: 0.92, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="glass-strong glow-soft relative w-full max-w-sm rounded-3xl p-7"
          >
            <button type="button" onClick={onClose} className="text-muted absolute right-4 top-4 hover:text-white">
              <X className="h-5 w-5" />
            </button>
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--c-primary)] to-[var(--c-accent)] text-lg font-bold">
                T
              </div>
              <h3 className="text-xl font-semibold">Admin Access</h3>
              <p className="text-muted mt-1 text-sm">Sign in to manage your studio.</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="lbl">Username</label>
                <input className="field" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
              </div>
              <div>
                <label className="lbl">Password</label>
                <input
                  className="field"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  autoFocus
                />
              </div>
            </div>

            {error && <p className="mt-3 text-center text-sm text-[var(--c-primary)]">{error}</p>}

            <button type="submit" disabled={loading} className="btn btn-primary mt-5 w-full justify-center">
              {loading ? "Signing in…" : "Sign In"}
            </button>
            <p className="text-muted mt-4 text-center text-xs">
              Default: <span className="text-white">admin</span> / <span className="text-white">admin1234</span>
            </p>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
