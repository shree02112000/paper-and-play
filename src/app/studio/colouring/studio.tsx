"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Shuffle } from "lucide-react";
import { THEMES, ART } from "@/lib/art";
import { AGE_GROUPS, themePages, bookPages, renderColouringPage, type AgeGroup, type ColouringBook } from "@/lib/colouring";
import { newSeed } from "@/lib/rand";
import { BookPreview } from "@/components/book-preview";
import { ExportBar } from "@/components/export-bar";
import { SvgView, Art } from "@/components/ui";
import { useDesignSave } from "@/components/use-design-save";

const COUNTS = [4, 6, 8, 10, 12, 16, 20, 26];

export function ColouringStudio() {
  const sp = useSearchParams();
  const initTheme = sp.get("theme") && THEMES[sp.get("theme")!] ? sp.get("theme")! : "dinosaurs";
  const [theme, setTheme] = useState(initTheme);
  const [age, setAge] = useState<AgeGroup>((sp.get("age") as AgeGroup) || "5-7");
  const [childName, setChildName] = useState(sp.get("name") ?? "");
  const [title, setTitle] = useState(sp.get("title") ?? `My ${THEMES[initTheme].label} Colouring Book`);
  const [titleTouched, setTitleTouched] = useState(!!sp.get("title"));
  const [seed, setSeed] = useState(7);
  const available = useMemo(() => themePages(theme, 12), [theme]);
  const [selected, setSelected] = useState<string[]>(() => themePages(initTheme, 12).slice(0, Math.min(Number(sp.get("pages") || 8), 26)).map((p) => p.id));
  const [mode, setMode] = useState<"custom" | "ready">("custom");

  const { save, saving } = useDesignSave<ColouringBook>("colouring", "/studio/colouring", (d, t) => {
    setTheme(d.theme); setAge(d.age); setChildName(d.childName); setTitle(t); setTitleTouched(true); setSeed(d.seed); setSelected(d.pages.map((p) => p.id));
  });

  useEffect(() => { if (!titleTouched) setTitle(`${childName ? `${childName}'s` : "My"} ${THEMES[theme].label} Colouring Book`); }, [theme, childName, titleTouched]);

  const changeTheme = (t: string) => { setTheme(t); setSelected(themePages(t, 12).slice(0, Math.min(selected.length || 8, themePages(t, 12).length)).map((p) => p.id)); };
  const setCount = (n: number) => setSelected(available.slice(0, Math.min(n, available.length)).map((p) => p.id));
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const book: ColouringBook = useMemo(() => ({
    title: title.slice(0, 50), childName: childName.slice(0, 24), theme, age, seed,
    pages: available.filter((p) => selected.includes(p.id)),
  }), [title, childName, theme, age, seed, available, selected]);
  const pages = useMemo(() => bookPages(book), [book]);
  const labels = ["Cover", ...book.pages.map((p) => (p.kind === "art" ? ART[p.art]?.name : p.value) ?? "Page")];
  const thumbs = useMemo(() => available.map((p) => ({ p, svg: renderColouringPage(p, { seed, showTitle: false }) })), [available, seed]);

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-lav-500">Colouring Book Studio</p>
          <h1 className="section-title">Build a colouring book 🖍️</h1>
          <p className="mt-1 text-ink-soft">Choose a theme, pick your pages, add a name to the cover — and print a complete book.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMode("custom")} className={`pill-tab ${mode === "custom" ? "pill-on" : "pill-off"}`}>✨ Personalised book</button>
          <button onClick={() => setMode("ready")} className={`pill-tab ${mode === "ready" ? "pill-on" : "pill-off"}`}>📚 Ready-made books</button>
        </div>
      </div>

      {mode === "ready" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(THEMES).map(([k, t]) => (
            <div key={k} className="card flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3]" style={{ background: t.color }}><Art name={t.art[0]} mode="line" className="absolute left-1/2 top-1/2 w-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-2" /></div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="font-display text-lg font-bold">{t.emoji} {t.label} Colouring Book</h3>
                <p className="text-sm text-ink-soft">{themePages(k, 12).length} pages • free to download</p>
                <div className="mt-auto flex gap-2 pt-2">
                  <button className="btn-primary btn-sm flex-1" onClick={() => { changeTheme(k); setTitleTouched(false); setCount(themePages(k, 12).length); setMode("custom"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Open &amp; print</button>
                </div>
              </div>
            </div>
          ))}
          <div className="card flex flex-col items-center justify-center gap-3 p-6 text-center sm:col-span-2 lg:col-span-4">
            <p className="font-semibold">Looking for printed, bound colouring books?</p>
            <Link href="/shop?type=colouring-book" className="btn-ghost">Browse the shop</Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <div className="space-y-5">
            <div className="card space-y-4 p-5">
              <h2 className="font-display text-lg font-bold">1. Cover details</h2>
              <label className="block"><span className="label">Child&apos;s first name (optional)</span><input className="input" value={childName} maxLength={24} onChange={(e) => setChildName(e.target.value.replace(/[<>]/g, ""))} placeholder="e.g. Aarav" /></label>
              <label className="block"><span className="label">Book title</span><input className="input" value={title} maxLength={50} onChange={(e) => { setTitle(e.target.value); setTitleTouched(true); }} /></label>
              <div><span className="label">Age group</span><div className="flex flex-wrap gap-2">{AGE_GROUPS.map((a) => <button key={a.id} onClick={() => setAge(a.id)} className={`pill-tab ${age === a.id ? "pill-on" : "pill-off"}`}>{a.label}</button>)}</div></div>
              <p className="text-xs text-ink-mute">🔒 We only print the first name on the cover. Nothing else about your child is needed.</p>
            </div>
            <div className="card space-y-3 p-5">
              <h2 className="font-display text-lg font-bold">2. Theme</h2>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(THEMES).map(([k, t]) => (
                  <button key={k} onClick={() => changeTheme(k)} className={`flex flex-col items-center gap-1 rounded-2xl p-2 text-xs font-bold transition ${theme === k ? "bg-lav-500 text-white shadow-pop" : "bg-lav-50 hover:bg-lav-100"}`}><span className="text-2xl">{t.emoji}</span>{t.label}</button>
                ))}
              </div>
            </div>
            <div className="card space-y-3 p-5">
              <div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">3. Pages ({selected.length})</h2>
                <button className="btn-ghost btn-sm" onClick={() => setSeed(newSeed())} title="New background decorations"><Shuffle className="h-4 w-4" /> Remix</button></div>
              <label className="block"><span className="label">Page count</span>
                <select className="input" value={COUNTS.includes(selected.length) ? selected.length : ""} onChange={(e) => setCount(Number(e.target.value))}>
                  {!COUNTS.includes(selected.length) && <option value="">{selected.length} (custom)</option>}
                  {COUNTS.filter((c) => c <= available.length).map((c) => <option key={c} value={c}>{c} pages</option>)}
                </select></label>
              <div className="grid max-h-[340px] grid-cols-4 gap-2 overflow-y-auto pr-1">
                {thumbs.map(({ p, svg }) => (
                  <button key={p.id} onClick={() => toggle(p.id)} className={`relative overflow-hidden rounded-lg bg-white transition ${selected.includes(p.id) ? "ring-4 ring-mint-300" : "opacity-60 ring-1 ring-lav-100 hover:opacity-100"}`} aria-pressed={selected.includes(p.id)} aria-label={`Toggle ${p.value ?? ART[p.art]?.name} page`}>
                    <SvgView svg={svg} />
                    {selected.includes(p.id) && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-mint-400 text-[10px] font-bold text-white">{selected.indexOf(p.id) + 1}</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-5">
            {book.pages.length ? <BookPreview pages={pages} labels={labels} /> : <div className="card p-10 text-center text-ink-soft">Select at least one page to preview your book.</div>}
            {book.pages.length > 0 && (
              <ExportBar kind="colouring" title={book.title} filename={book.title.replace(/\W+/g, "-").toLowerCase()} getPages={() => pages}
                onSave={() => save(book.title, book)} saving={saving} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
