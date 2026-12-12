"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Shuffle, Plus, Trash2, Heart } from "lucide-react";
import { WORKSHEETS, worksheetById, levelForAge, TOPICS, type Level } from "@/lib/worksheets";
import { AGE_GROUPS, type AgeGroup } from "@/lib/colouring";
import { newSeed } from "@/lib/rand";
import { BookPreview } from "@/components/book-preview";
import { ExportBar } from "@/components/export-bar";
import { useDesignSave } from "@/components/use-design-save";
import { useToast } from "@/components/providers";

interface WsPage { type: string; seed: number; level: Level; topic?: string; title?: string; instructions?: string }
interface WsData { pages: WsPage[]; age: AgeGroup; childName: string; favourite?: boolean }
const LEVELS: { id: Level; label: string; emoji: string }[] = [{ id: 1, label: "Easy", emoji: "🌱" }, { id: 2, label: "Medium", emoji: "🌼" }, { id: 3, label: "Tricky", emoji: "🌳" }];
const GROUPS = ["Literacy", "Maths", "Puzzles", "Thinking", "Science"] as const;

export function WorksheetStudio() {
  const sp = useSearchParams();
  const toast = useToast();
  const [type, setType] = useState(WORKSHEETS.some((w) => w.id === sp.get("type")) ? sp.get("type")! : "alphabet-tracing");
  const [age, setAge] = useState<AgeGroup>((sp.get("age") as AgeGroup) || "5-7");
  const [level, setLevel] = useState<Level>(levelForAge(sp.get("age") || "5-7"));
  const [topic, setTopic] = useState(TOPICS.includes(sp.get("topic") ?? "") ? sp.get("topic")! : "animals");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [childName, setChildName] = useState("");
  const [copies, setCopies] = useState(Number(sp.get("pages")) > 0 ? Math.min(10, Number(sp.get("pages"))) : 1);
  const [seeds, setSeeds] = useState<number[]>(() => Array.from({ length: 10 }, (_, i) => 1000 + i * 17));
  const [pack, setPack] = useState<WsPage[]>(() => (sp.get("types") ?? "").split(",").filter((t) => WORKSHEETS.some((w) => w.id === t)).map((t, i) => ({ type: t, seed: 500 + i * 31, level: levelForAge(sp.get("age") || "5-7"), topic: "animals" })));
  const ws = worksheetById(type);

  const { save, saving } = useDesignSave<WsData>("worksheet", "/studio/worksheets", (d) => { setPack(d.pages); setAge(d.age); setChildName(d.childName); });

  const current: WsPage[] = useMemo(() => Array.from({ length: copies }, (_, i) => ({ type, seed: seeds[i], level, topic, title: title || undefined, instructions: instructions || undefined })), [type, seeds, level, topic, title, instructions, copies]);
  const active = pack.length ? pack : current;
  const render = (p: WsPage) => worksheetById(p.type).render({ seed: p.seed, level: p.level, topic: p.topic, title: p.title, instructions: p.instructions, childName: childName || undefined });
  const pages = useMemo(() => active.map(render), [active, childName]); // eslint-disable-line react-hooks/exhaustive-deps
  const labels = active.map((p) => `${worksheetById(p.type).label} • ${LEVELS[p.level - 1].label}`);
  const docTitle = pack.length ? `Worksheet pack (${pack.length} pages)` : title || ws.defaultTitle;

  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-sky-500">Worksheet Creator</p>
        <h1 className="section-title">Make learning worksheets 📝</h1>
        <p className="mt-1 text-ink-soft">17 worksheet types, three difficulty levels, endless variations. Every click on “New version” makes a fresh sheet.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <div className="space-y-5">
          <div className="card space-y-4 p-5">
            <h2 className="font-display text-lg font-bold">1. Choose a worksheet</h2>
            {GROUPS.map((g) => (
              <div key={g}>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-mute">{g}</p>
                <div className="flex flex-wrap gap-1.5">
                  {WORKSHEETS.filter((w) => w.group === g).map((w) => (
                    <button key={w.id} onClick={() => { setType(w.id); setTitle(""); setInstructions(""); }} className={`chip px-3 py-1.5 text-[13px] ${type === w.id ? "bg-ink text-white shadow-pop" : "bg-sky-50 text-ink-soft hover:bg-sky-100"}`}>{w.emoji} {w.label}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="card space-y-4 p-5">
            <h2 className="font-display text-lg font-bold">2. Age &amp; difficulty</h2>
            <div className="flex flex-wrap gap-2">{AGE_GROUPS.map((a) => <button key={a.id} onClick={() => { setAge(a.id); setLevel(levelForAge(a.id)); }} className={`pill-tab ${age === a.id ? "pill-on" : "pill-off"}`}>{a.label}</button>)}</div>
            <div className="grid grid-cols-3 gap-2">{LEVELS.map((l) => <button key={l.id} onClick={() => setLevel(l.id)} className={`rounded-2xl p-3 text-center font-display font-bold ${level === l.id ? "bg-mint-400 text-white shadow-pop" : "bg-mint-50 hover:bg-mint-100"}`}><span className="block text-xl">{l.emoji}</span>{l.label}</button>)}</div>
            {ws.topics && <label className="block"><span className="label">Word topic</span><select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}</select></label>}
          </div>
          <div className="card space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">3. Customise</h2>
            <label className="block"><span className="label">Title</span><input className="input" maxLength={50} placeholder={ws.defaultTitle} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className="block"><span className="label">Instructions</span><textarea className="input min-h-[70px]" maxLength={120} placeholder={ws.defaultInstructions} value={instructions} onChange={(e) => setInstructions(e.target.value)} /></label>
            <label className="block"><span className="label">Child&apos;s first name on the sheet (optional)</span><input className="input" maxLength={24} value={childName} onChange={(e) => setChildName(e.target.value.replace(/[<>]/g, ""))} /></label>
            <div className="flex items-end gap-2">
              <label className="flex-1"><span className="label">Versions</span><select className="input" value={copies} onChange={(e) => setCopies(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n} page{n > 1 ? "s" : ""}</option>)}</select></label>
              <button className="btn-ghost" onClick={() => setSeeds(seeds.map(() => newSeed()))}><Shuffle className="h-4 w-4" /> New version</button>
            </div>
            <button className="btn-sky w-full" onClick={() => { setPack((p) => [...p, ...current.map((c) => ({ ...c, seed: newSeed() }))]); toast(`Added ${copies} page${copies > 1 ? "s" : ""} to your pack`); }}><Plus className="h-4 w-4" /> Add to my worksheet pack</button>
          </div>
          {pack.length > 0 && (
            <div className="card space-y-2 p-5">
              <div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">My pack ({pack.length})</h2><button className="btn-ghost btn-sm" onClick={() => setPack([])}>Clear</button></div>
              <ul className="max-h-60 space-y-1 overflow-y-auto">
                {pack.map((p, i) => (
                  <li key={i} className="flex items-center justify-between rounded-xl bg-sky-50 px-3 py-1.5 text-sm"><span>{worksheetById(p.type).emoji} {worksheetById(p.type).label} • {LEVELS[p.level - 1].label}</span>
                    <button onClick={() => setPack(pack.filter((_, k) => k !== i))} aria-label="Remove page"><Trash2 className="h-4 w-4 text-pink-500" /></button></li>
                ))}
              </ul>
              <p className="text-xs text-ink-mute">Export and save use your pack while it has pages.</p>
            </div>
          )}
        </div>
        <div className="space-y-5">
          {pack.length > 0 && <p className="rounded-2xl bg-sky-50 p-3 text-center text-sm font-semibold text-sky-500">Previewing your {pack.length}-page pack</p>}
          <BookPreview pages={pages} labels={labels} />
          <ExportBar kind="worksheets" title={docTitle} filename={docTitle.replace(/\W+/g, "-").toLowerCase()} getPages={() => pages} onSave={() => save(docTitle, { pages: active, age, childName })} saving={saving} />
          <button className="btn-ghost w-full" disabled={saving} onClick={() => save(`⭐ ${docTitle}`, { pages: active, age, childName, favourite: true })}><Heart className="h-4 w-4 text-pink-400" /> Save as favourite</button>
        </div>
      </div>
    </div>
  );
}
