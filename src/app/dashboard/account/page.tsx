"use client";

import { useEffect, useState } from "react";
import { Card, Field, PageHeader, SaveButton, TextInput, useFetch, useToast } from "@/components/admin/shared";
import { apiFetch } from "@/lib/client";

type Me = { admin: { username: string; email: string; name: string } | null };

function strength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
  return { score, label: labels[score] ?? "Weak" };
}

export default function AccountSettings() {
  const { toast } = useToast();
  const { data } = useFetch<Me>("/api/me");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  useEffect(() => {
    if (data?.admin) {
      setUsername(data.admin.username);
      setEmail(data.admin.email);
      setName(data.admin.name);
    }
  }, [data]);

  const pw = strength(next);
  const hasPassword = next.length > 0;

  const save = async () => {
    const body: Record<string, string> = { username, email, name };
    if (hasPassword) body.newPassword = next;
    if (hasPassword && !current) {
      toast("Enter your current password", "error");
      throw new Error("validation");
    }
    if (hasPassword) body.currentPassword = current;
    try {
      await apiFetch("/api/account", { method: "PUT", body: JSON.stringify(body) });
      toast(hasPassword ? "Account updated — other devices signed out" : "Account updated");
      setCurrent("");
      setNext("");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
      throw e;
    }
  };

  return (
    <div>
      <PageHeader title="Account Settings" subtitle="Manage your admin profile and password." />

      <div className="space-y-5">
        <Card className="space-y-4">
          <h3 className="font-semibold">Profile</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Username"><TextInput value={username} onChange={(e) => setUsername(e.target.value)} /></Field>
          </div>
          <Field label="Email"><TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        </Card>

        <Card className="space-y-4">
          <h3 className="font-semibold">Change Password</h3>
          <p className="text-xs text-muted">Changing your password immediately signs out every other device.</p>
          <Field label="Current Password"><TextInput type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" /></Field>
          <Field label="New Password"><TextInput type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></Field>
          {hasPassword && (
            <div>
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full ${i < pw.score ? "bg-[var(--c-primary)]" : "bg-white/10"}`} />
                ))}
              </div>
              <span className="mt-1 block text-xs text-muted">Strength: {pw.label}</span>
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <SaveButton onSave={save} label="Save Account" />
        </div>
      </div>
    </div>
  );
}
