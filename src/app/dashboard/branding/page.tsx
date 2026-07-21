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
  TagsInput,
  TextArea,
  TextInput,
  Toggle,
  useFetch,
  useToast,
} from "@/components/admin/shared";
import { apiFetch } from "@/lib/client";
import { cn } from "@/utils";
import type { Seo, Theme } from "@/db/schema";

type Content = { theme?: Theme; seo?: Seo };

export default function BrandingManager() {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<Content>("/api/content");
  const [tab, setTab] = useState<"theme" | "seo">("theme");
  const [theme, setTheme] = useState<Partial<Theme>>({});
  const [seo, setSeo] = useState<Partial<Seo>>({});

  useEffect(() => {
    if (data?.theme) setTheme({ ...data.theme });
    if (data?.seo) setSeo({ ...data.seo });
  }, [data]);

  const saveTheme = async () => {
    try {
      await apiFetch("/api/section/theme", { method: "PUT", body: JSON.stringify(theme) });
      toast("Theme saved — reloading…");
      setTimeout(() => window.location.reload(), 600);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
      throw e;
    }
  };
  const saveSeo = async () => {
    try {
      await apiFetch("/api/section/seo", { method: "PUT", body: JSON.stringify(seo) });
      toast("SEO saved");
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
      throw e;
    }
  };

  const t = (key: keyof Theme, value: string | number | boolean) => setTheme((f) => ({ ...f, [key]: value }));
  const s = (key: keyof Seo, value: unknown) => setSeo((f) => ({ ...f, [key]: value }));

  if (loading) return <div className="text-muted">Loading…</div>;

  return (
    <div>
      <PageHeader title="Branding & SEO" subtitle="Colors, typography, and search appearance." />

      <div className="mb-6 flex gap-2">
        {(["theme", "seo"] as const).map((tb) => (
          <button key={tb} onClick={() => setTab(tb)} className={cn("rounded-full px-4 py-1.5 text-sm capitalize", tab === tb ? "bg-[var(--c-primary)] text-white" : "bg-white/5 text-muted")}>
            {tb}
          </button>
        ))}
      </div>

      {tab === "theme" ? (
        <Card className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {([
              ["primaryColor", "Primary"],
              ["accentColor", "Accent"],
              ["secondaryColor", "Secondary"],
              ["backgroundColor", "Background"],
              ["surfaceColor", "Surface"],
              ["textColor", "Text"],
              ["mutedColor", "Muted"],
            ] as const).map(([k, label]) => (
              <Field key={k} label={label}>
                <ColorInput value={String(theme[k] ?? "#000000")} onChange={(v) => t(k, v)} />
              </Field>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Heading Font"><TextInput value={String(theme.headingFont ?? "")} onChange={(e) => t("headingFont", e.target.value)} /></Field>
            <Field label="Body Font"><TextInput value={String(theme.bodyFont ?? "")} onChange={(e) => t("bodyFont", e.target.value)} /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Card Radius"><RangeInput min={0} max={40} value={Number(theme.radius ?? 16)} onChange={(v) => t("radius", v)} /></Field>
            <Field label="Button Radius"><RangeInput min={0} max={999} value={Number(theme.buttonRadius ?? 999)} onChange={(v) => t("buttonRadius", v)} /></Field>
            <Field label="Glow Strength"><RangeInput min={0} max={100} value={Number(theme.glowStrength ?? 40)} onChange={(v) => t("glowStrength", v)} /></Field>
            <Field label="Grid Opacity"><RangeInput min={0} max={1} step={0.02} value={Number(theme.gridOpacity ?? 0.06)} onChange={(v) => t("gridOpacity", v)} /></Field>
            <Field label="Animation Speed"><RangeInput min={0} max={4} step={0.5} value={Number(theme.animationSpeed ?? 1)} onChange={(v) => t("animationSpeed", v)} /></Field>
          </div>
          <Toggle checked={Boolean(theme.gridVisible)} onChange={(v) => t("gridVisible", v)} label="Show Global Grid" />
          <div className="flex justify-end"><SaveButton onSave={saveTheme} /></div>
        </Card>
      ) : (
        <Card className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Meta Title"><TextInput value={String(seo.title ?? "")} onChange={(e) => s("title", e.target.value)} /></Field>
            <Field label="Canonical URL"><TextInput value={String(seo.canonical ?? "")} onChange={(e) => s("canonical", e.target.value)} /></Field>
          </div>
          <Field label="Meta Description"><TextArea rows={3} value={String(seo.description ?? "")} onChange={(e) => s("description", e.target.value)} /></Field>
          <Field label="Keywords"><TagsInput value={Array.isArray(seo.keywords) ? (seo.keywords as string[]) : []} onChange={(v) => s("keywords", v)} /></Field>
          <div className="divider-line" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="OG Title"><TextInput value={String(seo.ogTitle ?? "")} onChange={(e) => s("ogTitle", e.target.value)} /></Field>
            <Field label="Twitter Card">
              <SelectInput value={String(seo.twitterCard ?? "summary_large_image")} onChange={(v) => s("twitterCard", v)} options={[{ label: "Summary Large Image", value: "summary_large_image" }, { label: "Summary", value: "summary" }]} />
            </Field>
          </div>
          <Field label="OG Description"><TextArea rows={2} value={String(seo.ogDescription ?? "")} onChange={(e) => s("ogDescription", e.target.value)} /></Field>
          <ImagePicker label="OG Image" value={String(seo.ogImage ?? "")} onChange={(u, pid) => { s("ogImage", u); s("ogImagePublicId", pid ?? null); }} />
          <ImagePicker label="Favicon" value={String(seo.favicon ?? "")} onChange={(u) => s("favicon", u)} />
          <Field label="Robots"><TextInput value={String(seo.robots ?? "")} onChange={(e) => s("robots", e.target.value)} /></Field>
          <div className="flex justify-end"><SaveButton onSave={saveSeo} /></div>
        </Card>
      )}
    </div>
  );
}
