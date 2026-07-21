"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch, primeCsrf } from "@/lib/client";
import { cn } from "@/utils";
import type { MediaItem } from "@/db/schema";

/* ------------------------------------------------------------------ */
/*  Toast system                                                      */
/* ------------------------------------------------------------------ */

type ToastType = "success" | "error" | "info";
type ToastItem = { id: number; message: string; type: ToastType };
const ToastCtx = createContext<{ toast: (m: string, t?: ToastType) => void }>({ toast: () => {} });

export function useToast() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback((message: string, type: ToastType = "success") => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[500] flex w-[320px] flex-col gap-2">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              className={cn(
                "glass-strong flex items-center gap-3 rounded-xl border-l-2 px-4 py-3 text-sm shadow-lg",
                t.type === "success" && "border-l-emerald-500",
                t.type === "error" && "border-l-[var(--c-primary)]",
                t.type === "info" && "border-l-sky-500",
              )}
            >
              {t.type === "success" && <Check className="h-4 w-4 text-emerald-400" />}
              {t.type === "error" && <AlertCircle className="h-4 w-4 text-[var(--c-primary)]" />}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Data fetching hook                                                */
/* ------------------------------------------------------------------ */

export function useFetch<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!path) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const d = await apiFetch<T>(path);
      setData(d);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, reload: load, setData };
}

/* ------------------------------------------------------------------ */
/*  Form primitives                                                   */
/* ------------------------------------------------------------------ */

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="lbl">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("field", props.className)} />;
}
export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn("field resize-none", props.className)} />;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3"
    >
      <span className={cn("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-[var(--c-primary)]" : "bg-white/15")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </span>
      {label && <span className="text-sm">{label}</span>}
    </button>
  );
}

export function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value || "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-12 cursor-pointer rounded-lg border border-white/10 bg-transparent"
      />
      <input className="field" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function RangeInput({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--c-primary)]" />
      <span className="w-12 text-right text-sm tabular-nums text-muted">{value}</span>
    </div>
  );
}

export function SelectInput({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { label: string; value: string }[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="field">
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-[var(--c-surface)]">
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function TagsInput({ value, onChange, placeholder = "Type and press Enter" }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft("");
  };
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2">
      {value.map((t) => (
        <span key={t} className="chip">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} className="ml-1 opacity-70 hover:opacity-100">
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
        placeholder={placeholder}
        className="min-w-[120px] flex-1 bg-transparent px-2 py-1 text-sm outline-none placeholder:text-muted"
      />
    </div>
  );
}

export function SaveButton({ onSave, label = "Save Changes" }: { onSave: () => Promise<void>; label?: string }) {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const run = async () => {
    setState("saving");
    try {
      await onSave();
      setState("saved");
      setTimeout(() => setState("idle"), 1600);
    } catch {
      setState("idle");
    }
  };
  return (
    <button type="button" onClick={run} disabled={state === "saving"} className="btn btn-primary">
      {state === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
      {state === "saved" && <Check className="h-4 w-4" />}
      {state === "idle" && label}
      {state === "saving" && "Saving…"}
      {state === "saved" && "Saved"}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Modal + Media picker                                              */
/* ------------------------------------------------------------------ */

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[400] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.95, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 16, opacity: 0 }}
            className="glass-strong relative max-h-[85vh] w-full overflow-auto rounded-2xl p-6"
            style={{ maxWidth: wide ? 860 : 480 }}
          >
            {title && <h3 className="mb-4 text-lg font-semibold">{title}</h3>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ImagePicker({ value, onChange, label }: { value: string; onChange: (v: string, publicId?: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const { data, loading } = useFetch<MediaItem[]>("/api/media");

  return (
    <Field label={label}>
      <div className="flex items-start gap-3">
        <div className="h-20 w-28 flex-none overflow-hidden rounded-lg border border-white/10 bg-white/5">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted"><ImageIcon className="h-5 w-5" /></div>}
        </div>
        <div className="flex-1 space-y-2">
          <input className="field text-sm" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Image URL or public id" />
          <div className="flex gap-2">
            <button type="button" onClick={() => setOpen(true)} className="rounded-lg bg-white/8 px-3 py-1.5 text-xs hover:bg-white/12">Pick from media</button>
            {value && <button type="button" onClick={() => onChange("")} className="rounded-lg px-3 py-1.5 text-xs text-muted hover:text-white">Clear</button>}
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Select from media library" wide>
        {loading ? (
          <div className="py-10 text-center text-muted"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {(data ?? []).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onChange(m.url, m.publicId ?? undefined);
                  setOpen(false);
                }}
                className="group relative aspect-video overflow-hidden rounded-lg border border-white/10"
              >
                <img src={m.url} alt={m.alt} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
                <span className="absolute inset-0 bg-[var(--c-primary)]/0 transition-colors group-hover:bg-[var(--c-primary)]/20" />
              </button>
            ))}
          </div>
        )}
      </Modal>
    </Field>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard shell (sidebar + topbar)                                */
/* ------------------------------------------------------------------ */

const NAV = [
  { label: "Overview", href: "/dashboard", icon: "▦" },
  { label: "Portfolio", href: "/dashboard/portfolio", icon: "▦" },
  { label: "Content", href: "/dashboard/content", icon: "▦" },
  { label: "Backgrounds", href: "/dashboard/backgrounds", icon: "▦" },
  { label: "Branding & SEO", href: "/dashboard/branding", icon: "▦" },
  { label: "Media Library", href: "/dashboard/media", icon: "▦" },
  { label: "Testimonials", href: "/dashboard/testimonials", icon: "▦" },
  { label: "Messages", href: "/dashboard/messages", icon: "▦" },
  { label: "Account", href: "/dashboard/account", icon: "▦" },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebar, setSidebar] = useState(false);
  const { data: me } = useFetch<{ admin: { username: string; email: string; name: string } | null }>("/api/me");

  useEffect(() => {
    void primeCsrf();
  }, []);

  const logout = async () => {
    try {
      await apiFetch("/api/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[var(--c-bg)]">
      {/* Sidebar */}
      <aside className={cn("fixed inset-y-0 left-0 z-50 w-64 transform border-r border-white/8 bg-[var(--c-surface)]/80 backdrop-blur-xl transition-transform lg:translate-x-0", sidebar ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-16 items-center gap-2 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--c-primary)] to-[var(--c-accent)] font-bold">T</span>
          <span className="font-semibold">Studio CMS</span>
        </div>
        <nav className="mt-2 flex flex-col gap-1 px-3">
          {NAV.map((n) => {
            const activeLink = n.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(n.href);
            return (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setSidebar(false)}
                className={cn("rounded-lg px-3 py-2.5 text-sm transition-colors", activeLink ? "bg-[var(--c-primary)]/15 text-white" : "text-muted hover:bg-white/5 hover:text-white")}
              >
                {n.label}
              </a>
            );
          })}
        </nav>
        <button onClick={logout} className="absolute inset-x-3 bottom-4 rounded-lg bg-white/5 px-3 py-2.5 text-left text-sm text-muted hover:text-[var(--c-primary)]">
          Log out
        </button>
      </aside>

      {/* Topbar */}
      <div className="lg:pl-64">
        <header className="glass-strong sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/8 px-4 sm:px-6">
          <button onClick={() => setSidebar((v) => !v)} className="glass flex h-9 w-9 items-center justify-center rounded-lg lg:hidden">
            <span className="text-sm">☰</span>
          </button>
          <div className="hidden text-sm text-muted sm:block">
            Welcome back, <span className="text-white">{me?.admin?.name ?? "Admin"}</span>
          </div>
          <a href="/" target="_blank" className="rounded-lg bg-white/8 px-3 py-1.5 text-xs hover:bg-white/12">
            View site ↗
          </a>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="text-muted mt-1 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("glass rounded-2xl p-5 sm:p-6", className)}>{children}</div>;
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-white/10 py-16 text-center text-muted">
      {message}
    </div>
  );
}

export { Trash2, Search };
