"use client";

import { useState } from "react";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { Card, EmptyState, PageHeader, useFetch, useToast } from "@/components/admin/shared";
import { apiFetch } from "@/lib/client";
import { formatDate } from "@/utils";
import { cn } from "@/utils";
import type { Message } from "@/db/schema";

export default function MessagesInbox() {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<Message[]>("/api/messages");
  const [openId, setOpenId] = useState<string | null>(null);
  const items = data ?? [];

  const toggleRead = async (m: Message) => {
    try {
      await apiFetch(`/api/messages/${m.id}`, { method: "PATCH", body: JSON.stringify({ read: !m.read }) });
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    }
  };

  const remove = async (m: Message) => {
    if (!confirm("Delete this message?")) return;
    try {
      await apiFetch(`/api/messages/${m.id}`, { method: "DELETE" });
      toast("Message deleted");
      reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    }
  };

  const unread = items.filter((m) => !m.read).length;

  return (
    <div>
      <PageHeader title="Messages" subtitle={`${unread} unread of ${items.length} total`} />

      {loading ? (
        <div className="text-muted">Loading…</div>
      ) : items.length === 0 ? (
        <EmptyState message="No messages yet." />
      ) : (
        <div className="space-y-3">
          {items.map((m) => (
            <Card key={m.id} className={cn("!p-4 transition-colors", !m.read && "border-l-2 border-l-[var(--c-primary)]")}>
              <button onClick={() => { setOpenId(openId === m.id ? null : m.id); if (!m.read) toggleRead(m); }} className="flex w-full items-center justify-between gap-3 text-left">
                <div className="flex min-w-0 items-center gap-3">
                  {m.read ? <MailOpen className="h-4 w-4 flex-none text-muted" /> : <Mail className="h-4 w-4 flex-none text-[var(--c-accent)]" />}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn("truncate text-sm", !m.read && "font-semibold")}>{m.name}</span>
                      {!m.read && <span className="h-2 w-2 flex-none rounded-full bg-[var(--c-primary)]" />}
                    </div>
                    <p className="truncate text-xs text-muted">{m.subject || m.email}</p>
                  </div>
                </div>
                <span className="flex-none text-xs text-muted">{formatDate(m.createdAt)}</span>
              </button>

              {openId === m.id && (
                <div className="mt-4 border-t border-white/5 pt-4">
                  <div className="mb-2 flex flex-wrap gap-3 text-xs text-muted">
                    <span>{m.email}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-white/85">{m.message}</p>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => toggleRead(m)} className="rounded-lg bg-white/8 px-3 py-1.5 text-xs hover:bg-white/12">Mark {m.read ? "unread" : "read"}</button>
                    <button onClick={() => remove(m)} className="flex items-center gap-1 rounded-lg bg-white/8 px-3 py-1.5 text-xs text-muted hover:text-[var(--c-primary)]"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
