"use client";

import { Card, EmptyState, PageHeader, useFetch } from "@/components/admin/shared";
import { formatDate } from "@/utils";

interface DashboardStats {
  portfolioTotal: number;
  portfolioPublished: number;
  portfolioFeatured: number;
  messagesTotal: number;
  messagesUnread: number;
  testimonialsTotal: number;
  mediaTotal: number;
  totalViews: number;
  databaseStatus: string;
  cloudinaryStatus: string;
  recentMessages: { id: string; name: string; email: string; subject: string; read: boolean; createdAt: string }[];
  activity: { id: string; action: string; entity: string; createdAt: string }[];
  topProjects: { id: string; title: string; views: number; imageUrl: string }[];
}

export default function DashboardHome() {
  const { data, loading } = useFetch<DashboardStats>("/api/stats");

  if (loading || !data) {
    return <div className="text-muted">Loading dashboard…</div>;
  }

  const cards = [
    { label: "Total Projects", value: data.portfolioTotal },
    { label: "Published", value: data.portfolioPublished },
    { label: "Featured", value: data.portfolioFeatured },
    { label: "Total Views", value: data.totalViews.toLocaleString() },
    { label: "Messages", value: data.messagesTotal },
    { label: "Unread", value: data.messagesUnread },
    { label: "Testimonials", value: data.testimonialsTotal },
    { label: "Media Assets", value: data.mediaTotal },
  ];

  return (
    <div>
      <PageHeader title="Overview" subtitle="Your studio at a glance." />

      <div className="mb-6 flex flex-wrap gap-3">
        <StatusPill label="Database" value={data.databaseStatus} ok={data.databaseStatus === "online"} />
        <StatusPill label="Cloudinary" value={data.cloudinaryStatus} ok={data.cloudinaryStatus === "connected"} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="!p-5">
            <div className="text-3xl font-bold text-gradient">{c.value}</div>
            <div className="text-muted mt-1 text-xs">{c.label}</div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Recent Messages</h3>
          {data.recentMessages.length === 0 ? (
            <EmptyState message="No messages yet." />
          ) : (
            <ul className="space-y-3">
              {data.recentMessages.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 border-b border-white/5 pb-3 last:border-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {!m.read && <span className="h-2 w-2 flex-none rounded-full bg-[var(--c-primary)]" />}
                      <span className="truncate">{m.name}</span>
                    </div>
                    <p className="truncate text-xs text-muted">{m.subject || m.email}</p>
                  </div>
                  <span className="text-xs text-muted">{formatDate(m.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Top Projects</h3>
          {data.topProjects.length === 0 ? (
            <EmptyState message="No projects yet." />
          ) : (
            <ul className="space-y-3">
              {data.topProjects.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="text-muted w-4 text-sm">{i + 1}</span>
                  <img src={p.imageUrl} alt="" className="h-10 w-16 flex-none rounded object-cover" />
                  <span className="flex-1 truncate text-sm">{p.title}</span>
                  <span className="text-xs text-muted">{p.views.toLocaleString()} views</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <h3 className="mb-4 font-semibold">Latest Activity</h3>
        {data.activity.length === 0 ? (
          <EmptyState message="No activity recorded yet." />
        ) : (
          <ul className="space-y-2">
            {data.activity.map((a) => (
              <li key={a.id} className="flex items-center justify-between text-sm">
                <span className="text-muted">
                  <span className="text-white">{a.action.replace(/_/g, " ")}</span> · {a.entity}
                </span>
                <span className="text-xs text-muted">{formatDate(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function StatusPill({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs">
      <span className={ok ? "h-2 w-2 rounded-full bg-emerald-400" : "h-2 w-2 rounded-full bg-[var(--c-primary)]"} />
      <span className="text-muted">{label}:</span>
      <span className="capitalize">{value.replace("-", " ")}</span>
    </div>
  );
}
