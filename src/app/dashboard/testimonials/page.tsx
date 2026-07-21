"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  Card,
  EmptyState,
  Field,
  ImagePicker,
  Modal,
  PageHeader,
  SaveButton,
  TextArea,
  TextInput,
  Toggle,
  useFetch,
  useToast,
} from "@/components/admin/shared";
import { apiFetch } from "@/lib/client";
import type { Testimonial } from "@/db/schema";

type Draft = {
  id?: string;
  name: string;
  role: string;
  avatar: string;
  avatarPublicId?: string | null;
  content: string;
  rating: number;
  published: boolean;
  displayOrder: number;
};

const EMPTY: Draft = { name: "", role: "", avatar: "", avatarPublicId: null, content: "", rating: 5, published: true, displayOrder: 0 };

export default function TestimonialsManager() {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<Testimonial[]>("/api/testimonials");
  const [draft, setDraft] = useState<Draft | null>(null);
  const items = data ?? [];

  const remove = async (t: Testimonial) => {
    if (!confirm(`Delete testimonial from ${t.name}?`)) return;
    try {
      await apiFetch(`/api/testimonials/${t.id}`, { method: "DELETE" });
      toast("Testimonial deleted");
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    }
  };

  const save = async () => {
    if (!draft || !draft.name || !draft.content) {
      toast("Name and content are required", "error");
      throw new Error("validation");
    }
    const body = { name: draft.name, role: draft.role, avatar: draft.avatar, avatarPublicId: draft.avatarPublicId ?? null, content: draft.content, rating: draft.rating, published: draft.published, displayOrder: draft.displayOrder };
    try {
      if (draft.id) {
        await apiFetch(`/api/testimonials/${draft.id}`, { method: "PUT", body: JSON.stringify(body) });
        toast("Testimonial updated");
      } else {
        await apiFetch("/api/testimonials", { method: "POST", body: JSON.stringify(body) });
        toast("Testimonial added");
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
        title="Testimonials"
        subtitle="Manage client reviews."
        action={<button onClick={() => setDraft({ ...EMPTY, displayOrder: items.length })} className="btn btn-primary text-sm"><Plus className="h-4 w-4" /> Add</button>}
      />

      {loading ? (
        <div className="text-muted">Loading…</div>
      ) : items.length === 0 ? (
        <EmptyState message="No testimonials yet." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((t) => (
            <Card key={t.id} className="!p-4">
              <div className="flex items-start gap-3">
                <img src={t.avatar || `https://i.pravatar.cc/80?u=${t.name}`} alt={t.name} className="h-11 w-11 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="truncate text-sm font-semibold">{t.name}</span>
                    {!t.published && <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px]">Hidden</span>}
                  </div>
                  <p className="text-xs text-muted">{t.role}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-white/80">“{t.content}”</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-muted">★ {t.rating} · order {t.displayOrder}</span>
                <div className="flex gap-1">
                  <button onClick={() => setDraft({ id: t.id, name: t.name, role: t.role, avatar: t.avatar, avatarPublicId: t.avatarPublicId, content: t.content, rating: t.rating, published: t.published, displayOrder: t.displayOrder })} className="rounded p-1.5 text-muted hover:text-white"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(t)} className="rounded p-1.5 text-muted hover:text-[var(--c-primary)]"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit Testimonial" : "Add Testimonial"} wide>
        {draft && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Name"><TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
              <Field label="Role"><TextInput value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} /></Field>
            </div>
            <Field label="Content"><TextArea rows={3} value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} /></Field>
            <ImagePicker label="Avatar" value={draft.avatar} onChange={(u, pid) => setDraft({ ...draft, avatar: u, avatarPublicId: pid ?? draft.avatarPublicId })} />
            <div className="grid grid-cols-3 items-center gap-3">
              <Field label="Rating (1-5)"><TextInput type="number" min={1} max={5} value={draft.rating} onChange={(e) => setDraft({ ...draft, rating: Math.min(5, Math.max(1, Number(e.target.value))) })} /></Field>
              <Field label="Order"><TextInput type="number" value={draft.displayOrder} onChange={(e) => setDraft({ ...draft, displayOrder: Number(e.target.value) })} /></Field>
              <Toggle checked={draft.published} onChange={(v) => setDraft({ ...draft, published: v })} label="Published" />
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
