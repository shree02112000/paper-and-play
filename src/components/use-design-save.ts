"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, useAuth, useToast } from "./providers";
import type { DesignKind } from "@/lib/types";

/** Shared save/load logic for studio pages (?design=<id>). */
export function useDesignSave<T>(kind: DesignKind, path: string, onLoad: (data: T, title: string) => void) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const sp = useSearchParams();
  const [designId, setDesignId] = useState<string | null>(sp.get("design"));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const id = sp.get("design");
    if (!id) return;
    api<{ design: { id: string; title: string; data: T } }>(`/api/designs/${id}`).then((r) => { onLoad(r.design.data, r.design.title); setDesignId(r.design.id); toast("Saved design loaded", "info"); }).catch((e) => toast(e.message, "error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const save = async (title: string, data: T, thumbnail?: string) => {
    if (!user) { toast("Create a free parent account to save 💾", "info"); router.push(`/login?next=${encodeURIComponent(path)}`); return; }
    setSaving(true);
    try {
      if (designId) { await api(`/api/designs/${designId}`, { method: "PUT", json: { title, data, thumbnail } }); toast("Changes saved 💾"); }
      else { const r = await api<{ design: { id: string } }>("/api/designs", { method: "POST", json: { kind, title, data, thumbnail } }); setDesignId(r.design.id); router.replace(`${path}?design=${r.design.id}`); toast("Saved to your account 💾"); }
    } catch (e) { toast((e as Error).message, "error"); } finally { setSaving(false); }
  };
  return { save, saving, designId };
}
