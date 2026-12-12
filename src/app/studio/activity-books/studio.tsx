"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUp, ArrowDown, Trash2, Shuffle } from "lucide-react";
import { ACTIVITIES, BOOK_PRESETS, renderActivity, renderActivityCover, type ActivityPage, type ActivityType } from "@/lib/activity";
import { THEMES } from "@/lib/art";
import { newSeed } from "@/lib/rand";
import type { Level } from "@/lib/worksheets";
import { BookPreview } from "@/components/book-preview";
import { ExportBar } from "@/components/export-bar";
import { useDesignSave } from "@/components/use-design-save";

interface ActData { title: string; childName: string; theme: string; level: Level; pages: ActivityPage[] }
const seedPages = (types: ActivityType[]) => types.map((t, i) => ({ type: t, seed: 900 + i * 53 }));

export function ActivityStudio() {
  const sp = useSearchParams();
  const preset0 = BOOK_PRESETS.find((b) => b.id === sp.get("preset")) ?? BOOK_PRESETS[0];
  const [presetId, setPresetId] = useState(preset0.id);
  const [theme, setTheme] = useState(THEMES[sp.get("theme") ?? ""] ? sp.get("theme")! : preset0.theme);
  const [level, setLevel] = useState<Level>((Number(sp.get("level")) as Level) || 2);
  const [childName, setChildName] = useState(sp.get("name") ?? "");
  const [title, setTitle] = useState(sp.get("title") ?? preset0.label);
  const [pages, setPages] = useState<ActivityPage[]>(() => {
    const n = Number(sp.get("pages"));
    const base = preset0.activities;
    return seedPages(n > 0 ? Array.from({ length: Math.min(30, n) }, (_, i) => base[i % base.length]) : base);
  });
  const { save, saving } = useDesignSave<ActData>("activity", "/studio/activity-books", (d) => { setTitle(d.title); setChildName(d.childName); setTheme(d.theme); setLevel(d.level); setPages(d.pages); });

  const applyPreset = (id: string) => { const p = BOOK_PRESETS.find((b) => b.id === id)!; setPresetId(id); setTheme(p.theme); setTitle(p.label); setPages(seedPages(p.activities)); };
  const add = (t: ActivityType) => setPages((ps) => [...ps, { type: t, seed: newSeed() }]);
  const move = (i: number, d: -1 | 1) => setPages((ps) => { const a = [...ps]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });

  const svgs = useMemo(() => [renderActivityCover(title, childName, theme), ...pages.map((p) => renderActivity(p, theme, level, childName || undefined))], [title, childName, theme, level, pages]);
  const labels = ["Cover", ...pages.map((p) => ACTIVITIES.find((a) => a.id === p.type)?.label ?? p.type)];

  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-mint-500">Activity Books</p>
        <h1 className="section-title">Build an activity book 🧩</h1>
        <p className="mt-1 text-ink-soft">Start from a ready-made book or mix your own: mazes, puzzles, dot-to-dots, scavenger hunts and more.</p>
      </div>
      <div className="mb-6 flex gap-3 overflow-x-auto pb-2">
        {BOOK_PRESETS.map((b) => (
          <button key={b.id} onClick={() => applyPreset(b.id)} className={`w-48 shrink-0 rounded-3xl p-4 text-left transition ${presetId === b.id ? "bg-mint-400 text-white shadow-pop" : "card hover:-translate-y-0.5"}`}>
            <span className="text-2xl">{b.emoji}</span><p className="font-display font-bold">{b.label}</p><p className={`text-xs ${presetId === b.id ? "text-white/90" : "text-ink-mute"}`}>{b.desc}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <div className="space-y-5">
          <div className="card space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">Book details</h2>
            <label className="block"><span className="label">Title</span><input className="input" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className="block"><span className="label">Child&apos;s first name (optional)</span><input className="input" value={childName} maxLength={24} onChange={(e) => setChildName(e.target.value.replace(/[<>]/g, ""))} /></label>
            <label className="block"><span className="label">Theme</span><select className="input" value={theme} onChange={(e) => setTheme(e.target.value)}>{Object.entries(THEMES).filter(([k]) => !["alphabet", "numbers"].includes(k)).map(([k, t]) => <option key={k} value={k}>{t.emoji} {t.label}</option>)}</select></label>
            <div className="grid grid-cols-3 gap-2">{([1, 2, 3] as Level[]).map((l) => <button key={l} onClick={() => setLevel(l)} className={`rounded-2xl p-2 font-display font-bold ${level === l ? "bg-mint-400 text-white" : "bg-mint-50"}`}>{["Easy", "Medium", "Tricky"][l - 1]}</button>)}</div>
          </div>
          <div className="card space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">Add activities</h2>
            <div className="grid grid-cols-3 gap-2">{ACTIVITIES.map((a) => <button key={a.id} onClick={() => add(a.id)} className="flex flex-col items-center gap-1 rounded-2xl bg-mint-50 p-2 text-xs font-bold hover:bg-mint-100"><span className="text-2xl">{a.emoji}</span>{a.label}</button>)}</div>
          </div>
          <div className="card space-y-2 p-5">
            <div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">Pages ({pages.length})</h2><button className="btn-ghost btn-sm" onClick={() => setPages(pages.map((p) => ({ ...p, seed: newSeed() })))}><Shuffle className="h-4 w-4" /> Remix all</button></div>
            <ol className="max-h-72 space-y-1 overflow-y-auto">
              {pages.map((p, i) => (
                <li key={i} className="flex items-center gap-2 rounded-xl bg-mint-50 px-3 py-1.5 text-sm">
                  <span className="w-5 text-ink-mute">{i + 1}.</span><span className="flex-1">{ACTIVITIES.find((a) => a.id === p.type)?.emoji} {ACTIVITIES.find((a) => a.id === p.type)?.label}</span>
                  <button onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button><button onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  <button onClick={() => setPages(pages.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 className="h-4 w-4 text-pink-500" /></button>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="space-y-5">
          <BookPreview pages={svgs} labels={labels} />
          <ExportBar kind="activity" title={title} filename={title.replace(/\W+/g, "-").toLowerCase()} getPages={() => svgs} onSave={() => save(title, { title, childName, theme, level, pages })} saving={saving} />
        </div>
      </div>
    </div>
  );
}
