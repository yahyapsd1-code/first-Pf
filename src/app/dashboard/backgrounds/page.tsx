"use client";

import { useEffect, useState } from "react";
import {
  Card,
  ColorInput,
  Field,
  ImagePicker,
  PageHeader,
  RangeInput,
  SaveButton,
  SelectInput,
  TextArea,
  Toggle,
  useFetch,
  useToast,
} from "@/components/admin/shared";
import { SectionBackground } from "@/components/site/primitives";
import { apiFetch } from "@/lib/client";
import { cn } from "@/utils";
import type { Background } from "@/db/schema";

const SECTIONS = ["hero", "about", "statistics", "workflow", "journey", "services", "portfolio", "testimonials", "contact", "footer"];

function makeDefault(section: string): Background {
  return {
    id: "new",
    section,
    type: "gradient",
    desktopUrl: "",
    desktopPublicId: null,
    mobileUrl: "",
    mobilePublicId: null,
    gradient: "radial-gradient(1000px 600px at 15% 0%, color-mix(in srgb, var(--c-primary) 16%, transparent), transparent 60%)",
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
}

export default function BackgroundsManager() {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<Background[]>("/api/backgrounds");
  const [active, setActive] = useState(SECTIONS[0]!);
  const [form, setForm] = useState<Background>(makeDefault(active));

  useEffect(() => {
    if (!data) return;
    const match = data.find((b) => b.section === active);
    setForm(match ?? makeDefault(active));
  }, [data, active]);

  const set = <K extends keyof Background>(key: K, value: Background[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    try {
      await apiFetch(`/api/backgrounds/${active}`, { method: "PUT", body: JSON.stringify(form) });
      toast("Background saved");
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
      throw e;
    }
  };

  return (
    <div>
      <PageHeader title="Background Manager" subtitle="Control every section's background — image, video, gradient, grid and effects." />

      <div className="mb-6 flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button key={s} onClick={() => setActive(s)} className={cn("rounded-full px-3 py-1.5 text-xs capitalize transition-colors", active === s ? "bg-[var(--c-primary)] text-white" : "bg-white/5 text-muted hover:text-white")}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-muted">Loading…</div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <Card className="space-y-4">
            <Field label="Background Type">
              <SelectInput value={form.type} onChange={(v) => set("type", v as Background["type"])} options={[
                { label: "Gradient", value: "gradient" },
                { label: "Solid Color", value: "color" },
                { label: "Image", value: "image" },
                { label: "Video", value: "video" },
              ]} />
            </Field>

            {form.type === "image" && (
              <>
                <ImagePicker label="Desktop Image" value={form.desktopUrl} onChange={(u) => set("desktopUrl", u)} />
                <ImagePicker label="Mobile Image" value={form.mobileUrl} onChange={(u) => set("mobileUrl", u)} />
              </>
            )}
            {form.type === "video" && (
              <Field label="Video URL"><input className="field" value={form.desktopUrl} onChange={(e) => set("desktopUrl", e.target.value)} /></Field>
            )}
            {form.type === "gradient" && (
              <Field label="CSS Gradient"><TextArea rows={3} value={form.gradient} onChange={(e) => set("gradient", e.target.value)} /></Field>
            )}
            {(form.type === "color" || form.type === "gradient") && (
              <Field label="Base Color"><ColorInput value={form.color} onChange={(v) => set("color", v)} /></Field>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Overlay Color"><ColorInput value={form.overlayColor} onChange={(v) => set("overlayColor", v)} /></Field>
              <Field label="Overlay Opacity"><RangeInput min={0} max={1} step={0.05} value={form.opacity} onChange={(v) => set("opacity", v)} /></Field>
              <Field label="Blur (px)"><RangeInput min={0} max={40} value={form.blur} onChange={(v) => set("blur", v)} /></Field>
              <Field label="Brightness (%)"><RangeInput min={0} max={200} value={form.brightness} onChange={(v) => set("brightness", v)} /></Field>
              <Field label="Contrast (%)"><RangeInput min={0} max={200} value={form.contrast} onChange={(v) => set("contrast", v)} /></Field>
              <Field label="Saturation (%)"><RangeInput min={0} max={200} value={form.saturation} onChange={(v) => set("saturation", v)} /></Field>
              <Field label="Grid Opacity"><RangeInput min={0} max={1} step={0.02} value={form.gridOpacity} onChange={(v) => set("gridOpacity", v)} /></Field>
              <Field label="Animation Speed"><RangeInput min={0} max={4} step={0.5} value={form.animationSpeed} onChange={(v) => set("animationSpeed", v)} /></Field>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <Toggle checked={form.overlay} onChange={(v) => set("overlay", v)} label="Overlay" />
              <Toggle checked={form.grid} onChange={(v) => set("grid", v)} label="Grid" />
              <Toggle checked={form.particles} onChange={(v) => set("particles", v)} label="Particles" />
              <Toggle checked={form.parallax} onChange={(v) => set("parallax", v)} label="Parallax" />
            </div>

            <div className="flex justify-end pt-2">
              <SaveButton onSave={save} />
            </div>
          </Card>

          <div>
            <span className="lbl">Live Preview</span>
            <div className="relative h-72 overflow-hidden rounded-2xl border border-white/10">
              <SectionBackground background={form} />
              <div className="relative flex h-full items-center justify-center">
                <span className="text-sm text-white/70">{active}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
