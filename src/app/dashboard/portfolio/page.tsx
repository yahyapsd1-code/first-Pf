"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Star, Eye, ArrowUp, ArrowDown } from "lucide-react";
import {
  Card,
  EmptyState,
  Field,
  ImagePicker,
  Modal,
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
import type { PortfolioItem } from "@/db/schema";

type Draft = {
  id?: string;
  title: string;
  description: string;
  imageUrl: string;
  publicId?: string | null;
  tags: string[];
  published: boolean;
  featured: boolean;
  displayOrder: number;
};

const EMPTY: Draft = {
  title: "",
  description: "",
  imageUrl: "",
  publicId: null,
  tags: [],
  published: true,
  featured: false,
  displayOrder: 0,
};

export default function PortfolioManager() {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<PortfolioItem[]>("/api/portfolio");
  const [draft, setDraft] = useState<Draft | null>(null);

  const items = data ?? [];

  const quickUpdate = async (item: PortfolioItem, patch: Partial<Draft>) => {
    try {
      await apiFetch(`/api/portfolio/${item.id}`, { method: "PUT", body: JSON.stringify(patch) });
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    }
  };

  const remove = async (item: PortfolioItem) => {
    if (!confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/portfolio/${item.id}`, { method: "DELETE" });
      toast("Project deleted");
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    }
  };

  const save = async () => {
    if (!draft) return;
    if (!draft.title || !draft.imageUrl) {
      toast("Title and image are required", "error");
      throw new Error("validation");
    }
    const body = {
      title: draft.title,
      description: draft.description,
      imageUrl: draft.imageUrl,
      publicId: draft.publicId ?? null,
      tags: draft.tags,
      published: draft.published,
      featured: draft.featured,
      displayOrder: draft.displayOrder,
    };
    try {
      if (draft.id) {
        await apiFetch(`/api/portfolio/${draft.id}`, { method: "PUT", body: JSON.stringify(body) });
        toast("Project updated");
      } else {
        await apiFetch("/api/portfolio", { method: "POST", body: JSON.stringify(body) });
        toast("Project created");
      }
      setDraft(null);
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
      throw e;
    }
  };

  return (
    <div>
      <PageHeader
        title="Portfolio Manager"
        subtitle="Manage every thumbnail in your wall."
        action={
          <button onClick={() => setDraft({ ...EMPTY, displayOrder: items.length })} className="btn btn-primary text-sm">
            <Plus className="h-4 w-4" /> Add Thumbnail
          </button>
        }
      />

      {loading ? (
        <div className="text-muted">Loading…</div>
      ) : items.length === 0 ? (
        <EmptyState message="No thumbnails yet. Add your first project." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="!p-3">
              <div className="relative aspect-video overflow-hidden rounded-lg">
                <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                <div className="absolute right-2 top-2 flex gap-1">
                  {item.featured && <span className="rounded bg-[var(--c-primary)] px-1.5 py-0.5 text-[10px] font-semibold">Featured</span>}
                  {!item.published && <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px]">Draft</span>}
                </div>
              </div>
              <div className="mt-3 px-1">
                <h3 className="truncate text-sm font-semibold">{item.title}</h3>
                <p className="text-xs text-muted">Order {item.displayOrder} · {item.views.toLocaleString()} views</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button onClick={() => quickUpdate(item, { published: !item.published })} className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs ${item.published ? "bg-emerald-500/15 text-emerald-400" : "bg-white/8 text-muted"}`}>
                    <Eye className="h-3 w-3" /> {item.published ? "Published" : "Hidden"}
                  </button>
                  <button onClick={() => quickUpdate(item, { featured: !item.featured })} className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs ${item.featured ? "bg-[var(--c-primary)]/15 text-[var(--c-accent)]" : "bg-white/8 text-muted"}`}>
                    <Star className="h-3 w-3" /> Featured
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
                  <div className="flex gap-1">
                    <button onClick={() => quickUpdate(item, { displayOrder: Math.max(0, item.displayOrder - 1) })} className="rounded p-1 text-muted hover:text-white"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button onClick={() => quickUpdate(item, { displayOrder: item.displayOrder + 1 })} className="rounded p-1 text-muted hover:text-white"><ArrowDown className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setDraft({ id: item.id, title: item.title, description: item.description, imageUrl: item.imageUrl, publicId: item.publicId, tags: item.tags, published: item.published, featured: item.featured, displayOrder: item.displayOrder })} className="rounded p-1.5 text-muted hover:text-white"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(item)} className="rounded p-1.5 text-muted hover:text-[var(--c-primary)]"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Thumbnail" : "Add Thumbnail"} wide>
        {draft && (
          <div className="space-y-4">
            <Field label="Title">
              <TextInput value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <Field label="Description">
              <TextArea rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </Field>
            <ImagePicker label="Image" value={draft.imageUrl} onChange={(url, pid) => setDraft({ ...draft, imageUrl: url, publicId: pid ?? draft.publicId })} />
            <Field label="Tags">
              <TagsInput value={draft.tags} onChange={(tags) => setDraft({ ...draft, tags })} />
            </Field>
            <div className="grid grid-cols-3 items-center gap-3">
              <Toggle checked={draft.published} onChange={(v) => setDraft({ ...draft, published: v })} label="Published" />
              <Toggle checked={draft.featured} onChange={(v) => setDraft({ ...draft, featured: v })} label="Featured" />
              <Field label="Order">
                <TextInput type="number" value={draft.displayOrder} onChange={(e) => setDraft({ ...draft, displayOrder: Number(e.target.value) })} />
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setDraft(null)} className="rounded-lg bg-white/8 px-4 py-2 text-sm">Cancel</button>
              <SaveButton onSave={save} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
