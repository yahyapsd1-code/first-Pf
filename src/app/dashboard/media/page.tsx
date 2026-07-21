"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Plus, Search, Trash2, Upload, Loader2 } from "lucide-react";
import { Card, EmptyState, Field, Modal, PageHeader, TextInput, useFetch, useToast } from "@/components/admin/shared";
import { apiFetch } from "@/lib/client";
import { cn } from "@/utils";
import { formatBytes } from "@/utils";
import type { MediaItem } from "@/db/schema";

type SignResp = { configured: boolean; signature: { cloudName: string; apiKey: string; timestamp: number; signature: string; folder: string } | null };

export default function MediaLibrary() {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<MediaItem[]>("/api/media");
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("all");
  const [open, setOpen] = useState(false);

  const items = data ?? [];
  const folders = useMemo(() => Array.from(new Set(items.map((m) => m.folder))), [items]);
  const filtered = items.filter(
    (m) => (folder === "all" || m.folder === folder) && (m.alt.toLowerCase().includes(query.toLowerCase()) || m.url.toLowerCase().includes(query.toLowerCase())),
  );

  const remove = async (m: MediaItem) => {
    if (!confirm("Delete this media asset?")) return;
    try {
      await apiFetch(`/api/media/${m.id}`, { method: "DELETE" });
      toast("Media deleted");
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    }
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast("URL copied");
    } catch {
      toast("Copy failed", "error");
    }
  };

  return (
    <div>
      <PageHeader
        title="Media Library"
        subtitle="Cloudinary-backed assets. Copy a URL to use anywhere."
        action={
          <button onClick={() => setOpen(true)} className="btn btn-primary text-sm">
            <Plus className="h-4 w-4" /> Add Media
          </button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="field pl-9" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className="field w-auto" value={folder} onChange={(e) => setFolder(e.target.value)}>
          <option value="all" className="bg-[var(--c-surface)]">All folders</option>
          {folders.map((f) => (
            <option key={f} value={f} className="bg-[var(--c-surface)]">{f}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-muted">Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState message="No media found. Add your first asset." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((m) => (
            <Card key={m.id} className="!p-2.5">
              <div className="relative aspect-video overflow-hidden rounded-lg bg-black/30">
                <img src={m.url} alt={m.alt} className="h-full w-full object-cover" />
              </div>
              <div className="mt-2 flex items-center justify-between px-1">
                <span className="text-xs text-muted">{m.folder}</span>
                <span className="text-[10px] text-muted">{formatBytes(m.bytes)}</span>
              </div>
              <div className="mt-2 flex gap-1 px-1 pb-1">
                <button onClick={() => copy(m.url)} className="flex flex-1 items-center justify-center gap-1 rounded-md bg-white/8 py-1.5 text-xs hover:bg-white/12"><Copy className="h-3 w-3" /> URL</button>
                <button onClick={() => remove(m)} className="rounded-md bg-white/8 p-1.5 text-muted hover:text-[var(--c-primary)]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <AddMediaModal open={open} onClose={() => setOpen(false)} onDone={() => { setOpen(false); reload(); }} />
    </div>
  );
}

function AddMediaModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [busy, setBusy] = useState(false);
  const [sign, setSign] = useState<SignResp | null>(null);
  const [url, setUrl] = useState("");
  const [publicId, setPublicId] = useState("");
  const [alt, setAlt] = useState("");
  const [folderName, setFolderName] = useState("general");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    apiFetch<SignResp>("/api/upload/sign")
      .then((s) => {
        if (cancelled) return;
        setSign(s);
        if (!s.configured) setMode("url");
      })
      .catch(() => setMode("url"));
    return () => {
      cancelled = true;
    };
  }, [open]);

  const onFile = async (file: File) => {
    if (!sign?.signature) {
      toast("Cloudinary not configured — use URL mode", "error");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", sign.signature.apiKey);
      fd.append("timestamp", String(sign.signature.timestamp));
      fd.append("signature", sign.signature.signature);
      fd.append("folder", sign.signature.folder);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${sign.signature.cloudName}/auto/upload`, { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.secure_url) throw new Error("Upload failed");
      await apiFetch("/api/media", {
        method: "POST",
        body: JSON.stringify({ url: json.secure_url, publicId: json.public_id, format: "image", width: json.width ?? 0, height: json.height ?? 0, bytes: json.bytes ?? 0, alt: file.name, folder: sign.signature.folder }),
      });
      toast("Uploaded");
      onDone();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Upload failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const saveUrl = async () => {
    if (!url) {
      toast("URL is required", "error");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/api/media", { method: "POST", body: JSON.stringify({ url, publicId, alt: alt || "media", folder: folderName || "general" }) });
      toast("Media added");
      onDone();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Media" wide>
      <div className="mb-4 flex gap-2">
        <button onClick={() => setMode("upload")} className={cn("rounded-full px-3 py-1 text-sm", mode === "upload" ? "bg-[var(--c-primary)] text-white" : "bg-white/5 text-muted")}>Upload</button>
        <button onClick={() => setMode("url")} className={cn("rounded-full px-3 py-1 text-sm", mode === "url" ? "bg-[var(--c-primary)] text-white" : "bg-white/5 text-muted")}>Paste URL</button>
      </div>

      {mode === "upload" ? (
        <div>
          {sign && !sign.configured && <p className="mb-3 rounded-lg bg-amber-500/10 p-3 text-xs text-amber-300">Cloudinary is not configured. Switch to “Paste URL” or set CLOUDINARY_* env vars.</p>}
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 py-10 text-center hover:border-[var(--c-primary)]/50">
            {busy ? <Loader2 className="h-6 w-6 animate-spin text-muted" /> : <Upload className="h-6 w-6 text-muted" />}
            <span className="mt-2 text-sm text-muted">{busy ? "Uploading…" : "Click to choose a file"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} disabled={busy || !sign?.configured} />
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          <Field label="Image URL"><TextInput value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://res.cloudinary.com/..." /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Public ID (optional)"><TextInput value={publicId} onChange={(e) => setPublicId(e.target.value)} /></Field>
            <Field label="Folder"><TextInput value={folderName} onChange={(e) => setFolderName(e.target.value)} /></Field>
          </div>
          <Field label="Alt text"><TextInput value={alt} onChange={(e) => setAlt(e.target.value)} /></Field>
          <div className="flex justify-end">
            <button onClick={saveUrl} disabled={busy} className="btn btn-primary text-sm">{busy ? "Adding…" : "Add Media"}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}


