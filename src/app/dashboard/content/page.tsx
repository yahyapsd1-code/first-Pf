"use client";

import { useEffect, useState } from "react";
import {
  Field,
  ImagePicker,
  PageHeader,
  SaveButton,
  TagsInput,
  TextArea,
  TextInput,
  Toggle,
  useFetch,
  useToast,
} from "@/components/admin/shared";
import { apiFetch } from "@/lib/client";
import { cn } from "@/utils";

type SubField = { key: string; label: string; kind: "text" | "number" };
type FieldDef =
  | { key: string; label: string; type: "text" | "url" }
  | { key: string; label: string; type: "textarea" }
  | { key: string; label: string; type: "number" }
  | { key: string; label: string; type: "boolean" }
  | { key: string; label: string; type: "image" }
  | { key: string; label: string; type: "stringarray" }
  | { key: string; label: string; type: "objectarray"; fields: SubField[] };
type SectionConfig = { section: string; label: string; fields: FieldDef[] };

const CONFIG: SectionConfig[] = [
  {
    section: "hero",
    label: "Hero",
    fields: [
      { key: "badge", label: "Badge", type: "text" },
      { key: "titleLine1", label: "Title Line 1", type: "text" },
      { key: "titleLine2", label: "Title Line 2", type: "text" },
      { key: "titleHighlight", label: "Highlighted Line", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "ctaPrimaryLabel", label: "Primary Button Label", type: "text" },
      { key: "ctaPrimaryHref", label: "Primary Button Link", type: "url" },
      { key: "ctaSecondaryLabel", label: "Secondary Button Label", type: "text" },
      { key: "ctaSecondaryHref", label: "Secondary Button Link", type: "url" },
      { key: "profileImage", label: "Profile Image", type: "image" },
      { key: "starsLabel", label: "Stars Label", type: "text" },
      { key: "starsRating", label: "Star Rating (1-5)", type: "number" },
      { key: "glowStrength", label: "Glow Strength (0-100)", type: "number" },
      { key: "showStars", label: "Show Stars", type: "boolean" },
      { key: "mouseEffects", label: "Mouse Parallax Effects", type: "boolean" },
      { key: "floatingCards", label: "Floating Stat Cards", type: "objectarray", fields: [{ key: "label", label: "Label", kind: "text" }, { key: "value", label: "Value", kind: "text" }] },
    ],
  },
  {
    section: "about",
    label: "About",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "bio", label: "Biography", type: "textarea" },
      { key: "image", label: "Image", type: "image" },
      { key: "skills", label: "Skills", type: "objectarray", fields: [{ key: "name", label: "Name", kind: "text" }, { key: "level", label: "Level %", kind: "number" }] },
    ],
  },
  {
    section: "services",
    label: "Services",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "subheading", label: "Subheading", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "priceLabel", label: "Price Label", type: "text" },
      { key: "ctaLabel", label: "CTA Label", type: "text" },
      { key: "ctaHref", label: "CTA Link", type: "url" },
      { key: "features", label: "Features", type: "stringarray" },
    ],
  },
  {
    section: "workflow",
    label: "Workflow",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "subheading", label: "Subheading", type: "text" },
      { key: "steps", label: "Steps", type: "objectarray", fields: [{ key: "title", label: "Title", kind: "text" }, { key: "description", label: "Description", kind: "text" }, { key: "icon", label: "Icon (search|lightbulb|pen-tool|zap)", kind: "text" }] },
    ],
  },
  {
    section: "journey",
    label: "Journey",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "subheading", label: "Subheading", type: "text" },
      { key: "items", label: "Milestones", type: "objectarray", fields: [{ key: "year", label: "Year", kind: "text" }, { key: "title", label: "Title", kind: "text" }, { key: "description", label: "Description", kind: "text" }] },
    ],
  },
  {
    section: "statistics",
    label: "Statistics",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "subheading", label: "Subheading", type: "text" },
      { key: "items", label: "Stats", type: "objectarray", fields: [{ key: "label", label: "Label", kind: "text" }, { key: "value", label: "Value (number)", kind: "text" }, { key: "prefix", label: "Prefix", kind: "text" }, { key: "suffix", label: "Suffix", kind: "text" }] },
    ],
  },
  {
    section: "contact",
    label: "Contact",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "subheading", label: "Subheading", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "phone", label: "Phone", type: "text" },
      { key: "location", label: "Location", type: "text" },
    ],
  },
  {
    section: "social",
    label: "Social",
    fields: [
      { key: "instagram", label: "Instagram URL", type: "url" },
      { key: "x", label: "X URL", type: "url" },
      { key: "discord", label: "Discord URL", type: "url" },
    ],
  },
  {
    section: "footer",
    label: "Footer",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "copyright", label: "Copyright", type: "text" },
      { key: "quickLinks", label: "Quick Links", type: "objectarray", fields: [{ key: "label", label: "Label", kind: "text" }, { key: "href", label: "Link", kind: "text" }] },
    ],
  },
];

function clone(v: unknown): Record<string, unknown> {
  try {
    return JSON.parse(JSON.stringify(v ?? {})) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function addTemplate(fields: SubField[]): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  fields.forEach((f) => (obj[f.key] = f.kind === "number" ? 0 : ""));
  return obj;
}

export default function ContentManager() {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<Record<string, unknown>>("/api/content");
  const [active, setActive] = useState(CONFIG[0]!.section);
  const [form, setForm] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (data) setForm(clone(data[active]));
  }, [data, active]);

  const section = CONFIG.find((c) => c.section === active) ?? CONFIG[0]!;

  const set = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    try {
      await apiFetch(`/api/section/${active}`, { method: "PUT", body: JSON.stringify(form) });
      toast("Section saved");
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
      throw e;
    }
  };

  return (
    <div>
      <PageHeader title="Content Manager" subtitle="Edit every text section of your site." />

      <div className="mb-6 flex flex-wrap gap-2">
        {CONFIG.map((c) => (
          <button
            key={c.section}
            onClick={() => setActive(c.section)}
            className={cn("rounded-full px-3.5 py-1.5 text-sm transition-colors", active === c.section ? "bg-[var(--c-primary)] text-white" : "bg-white/5 text-muted hover:text-white")}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-muted">Loading…</div>
      ) : (
        <div className="space-y-5">
          {section.fields.map((def) => {
            const value = form[def.key];
            if (def.type === "image") {
              return <ImagePicker key={def.key} label={def.label} value={String(value ?? "")} onChange={(u) => set(def.key, u)} />;
            }
            if (def.type === "boolean") {
              return (
                <Field key={def.key} label={def.label}>
                  <Toggle checked={Boolean(value)} onChange={(v) => set(def.key, v)} />
                </Field>
              );
            }
            if (def.type === "stringarray") {
              return (
                <Field key={def.key} label={def.label}>
                  <TagsInput value={Array.isArray(value) ? (value as string[]) : []} onChange={(v) => set(def.key, v)} />
                </Field>
              );
            }
            if (def.type === "objectarray") {
              return (
                <ObjectArrayEditor key={def.key} def={def} value={value} onChange={(v) => set(def.key, v)} />
              );
            }
            if (def.type === "textarea") {
              return (
                <Field key={def.key} label={def.label}>
                  <TextArea rows={4} value={String(value ?? "")} onChange={(e) => set(def.key, e.target.value)} />
                </Field>
              );
            }
            if (def.type === "number") {
              return (
                <Field key={def.key} label={def.label}>
                  <TextInput type="number" value={Number(value ?? 0)} onChange={(e) => set(def.key, Number(e.target.value))} />
                </Field>
              );
            }
            return (
              <Field key={def.key} label={def.label}>
                <TextInput value={String(value ?? "")} onChange={(e) => set(def.key, e.target.value)} />
              </Field>
            );
          })}

          <div className="sticky bottom-4 flex justify-end pt-2">
            <SaveButton onSave={save} label={`Save ${section.label}`} />
          </div>
        </div>
      )}
    </div>
  );
}

function ObjectArrayEditor({ def, value, onChange }: { def: Extract<FieldDef, { type: "objectarray" }>; value: unknown; onChange: (v: unknown) => void }) {
  const arr = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
  const setItem = (idx: number, fkey: string, fval: unknown) => {
    onChange(arr.map((it, i) => (i === idx ? { ...it, [fkey]: fval } : it)));
  };
  return (
    <div>
      <span className="lbl">{def.label}</span>
      <div className="space-y-2">
        {arr.map((it, idx) => (
          <div key={idx} className="rounded-xl border border-white/10 bg-white/4 p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              {def.fields.map((f) => (
                <div key={f.key}>
                  <span className="lbl">{f.label}</span>
                  <input
                    className="field"
                    type={f.kind === "number" ? "number" : "text"}
                    value={String(it[f.key] ?? "")}
                    onChange={(e) => setItem(idx, f.key, f.kind === "number" ? Number(e.target.value) : e.target.value)}
                  />
                </div>
              ))}
            </div>
            <button onClick={() => onChange(arr.filter((_, i) => i !== idx))} className="mt-2 text-xs text-[var(--c-primary)]">Remove</button>
          </div>
        ))}
      </div>
      <button onClick={() => onChange([...arr, addTemplate(def.fields)])} className="mt-2 rounded-lg bg-white/8 px-3 py-1.5 text-sm hover:bg-white/12">+ Add item</button>
    </div>
  );
}
