"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Wand2 } from "lucide-react";
import { api, useToast } from "@/components/providers";
import { Spinner, SvgView, Floaters } from "@/components/ui";
import { StickerThumb } from "@/components/sticker-thumb";
import { THEMES, ART } from "@/lib/art";
import { productPages } from "@/lib/product-pages";
import { blankSticker, uid, type StickerDesign } from "@/lib/stickers";
import { worksheetById } from "@/lib/worksheets";

interface Plan { product: "stickers" | "colouring" | "worksheets" | "activity"; theme: string; age: string; pages: number; title: string; childName: string; worksheetTypes: string[]; activityPreset: string; ideas: string[]; summary: string }
const PRESETS = [
  ["🦄", "Create a unicorn sticker sheet."], ["🦖", "Make a dinosaur colouring book for a 5-year-old."], ["🔤", "Create alphabet worksheets for kindergarten."],
  ["👑", "Generate a princess-themed birthday sticker pack for Mira."], ["🐾", "Create a 10-page animal activity book."], ["🚀", "A space maze and puzzle book for an 8-year-old."],
];

function studioHref(p: Plan) {
  const q = new URLSearchParams();
  if (p.childName) q.set("name", p.childName);
  if (p.product === "stickers") { q.set("theme", p.theme); return `/studio/stickers?${q}`; }
  q.set("age", p.age); q.set("pages", String(p.pages));
  if (p.product === "colouring") { q.set("theme", p.theme); q.set("title", p.title); return `/studio/colouring?${q}`; }
  if (p.product === "worksheets") { q.set("types", (p.worksheetTypes.length ? p.worksheetTypes : ["alphabet-tracing"]).join(",")); return `/studio/worksheets?${q}`; }
  q.set("theme", p.theme); q.set("title", p.title); if (p.activityPreset) q.set("preset", p.activityPreset); return `/studio/activity-books?${q}`;
}

export default function AiPage() {
  const toast = useToast();
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [source, setSource] = useState("");
  const [blocked, setBlocked] = useState<{ reason?: string; suggestion?: string } | null>(null);

  const run = async (text = prompt) => {
    if (text.trim().length < 3) return;
    setBusy(true); setBlocked(null); setPlan(null);
    try {
      const r = await api<{ plan?: Plan; source?: string; blocked?: boolean; reason?: string; suggestion?: string }>("/api/ai/plan", { method: "POST", json: { prompt: text } });
      if (r.blocked) setBlocked(r); else { setPlan(r.plan!); setSource(r.source ?? ""); }
    } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); }
  };

  const preview = useMemo(() => {
    if (!plan) return { pages: [] as string[], stickers: [] as StickerDesign[] };
    if (plan.product === "stickers") {
      const arts = [...new Set(THEMES[plan.theme]?.art ?? ["star"])].slice(0, 4);
      const bgs = ["#FFE0EC", "#ECE4FF", "#D6F7E8", "#DBF0FF"];
      return { pages: [], stickers: arts.map((a, i) => ({ ...blankSticker(), shape: ["circle", "star", "heart", "cloud"][i], bg: bgs[i], elements: [{ id: uid(), type: "art" as const, art: a, x: 200, y: plan.childName ? 175 : 205, rotation: 0, scale: plan.childName ? 0.95 : 1.2 }, ...(plan.childName ? [{ id: uid(), type: "text" as const, text: plan.childName, x: 200, y: 312, rotation: 0, scale: 1, font: "Fredoka", fontSize: 44, fill: "#7C5CE0" }] : [])] })) };
    }
    if (plan.product === "worksheets") return { pages: (plan.worksheetTypes.length ? plan.worksheetTypes : ["alphabet-tracing"]).slice(0, 3).map((w, i) => worksheetById(w).render({ seed: 11 + i, level: plan.age === "2-4" || plan.age === "5-7" ? 1 : 2 })), stickers: [] };
    const spec = plan.product === "colouring" ? { kind: "colouring" as const, theme: plan.theme, pages: Math.min(plan.pages, 12) } : { kind: "activity" as const, theme: plan.theme, preset: plan.activityPreset || "learning", level: 2 as const };
    return { pages: productPages(spec, plan.title, plan.childName).slice(0, 3), stickers: [] };
  }, [plan]);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-pink-100 via-[#FFFDF7] to-pink-50 py-14">
        <Floaters />
        <div className="container-x relative max-w-3xl text-center">
          <span className="chip bg-white text-lav-500 shadow-soft">✨ AI Magic • kid-safe by design</span>
          <h1 className="section-title mt-3 text-4xl sm:text-5xl">Describe it. We&apos;ll design it.</h1>
          <p className="mt-2 text-ink-soft">Tell us what you need and our assistant plans the stickers, pages or worksheets — then opens them in the right studio, ready to tweak and print.</p>
          <form onSubmit={(e) => { e.preventDefault(); run(); }} className="mt-6 flex flex-col gap-2 rounded-4xl bg-white p-2 shadow-soft ring-2 ring-lav-100 sm:flex-row">
            <input className="flex-1 rounded-3xl px-4 py-3 outline-none" maxLength={500} placeholder="e.g. Make a dinosaur colouring book for a 5-year-old named Kabir" value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-label="Describe what to create" />
            <button className="btn-lav px-6 py-3" disabled={busy || prompt.trim().length < 3}>{busy ? <Spinner /> : <Wand2 className="h-4 w-4" />} Create</button>
          </form>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {PRESETS.map(([e, t]) => <button key={t} onClick={() => { setPrompt(t); run(t); }} className="chip bg-white px-3 py-1.5 text-sm text-ink-soft ring-1 ring-lav-100 hover:bg-lav-50">{e} {t}</button>)}
          </div>
        </div>
      </section>

      <div className="container-x max-w-5xl py-10">
        {busy && <div className="card flex items-center justify-center gap-3 p-10 text-lav-500"><Spinner className="h-6 w-6" /> Mixing colours and sharpening crayons…</div>}
        {blocked && <div className="card space-y-2 p-6 text-center"><p className="text-4xl">🙈</p><p className="font-display text-xl font-bold">{blocked.reason}</p><p className="text-ink-soft">{blocked.suggestion}</p></div>}
        {plan && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <div className="card space-y-4 p-6">
              <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-lav-500" /><h2 className="font-display text-2xl font-bold">{plan.title}</h2></div>
              <p className="text-ink-soft">{plan.summary}</p>
              <div className="flex flex-wrap gap-2 text-sm">
                <span className="chip bg-lav-100 text-lav-700">{{ stickers: "🌈 Stickers", colouring: "🖍️ Colouring book", worksheets: "📝 Worksheets", activity: "🧩 Activity book" }[plan.product]}</span>
                <span className="chip bg-pink-100 text-pink-500">{THEMES[plan.theme]?.emoji} {THEMES[plan.theme]?.label}</span>
                <span className="chip bg-mint-100 text-mint-500">Ages {plan.age}</span>
                {plan.product !== "stickers" && <span className="chip bg-sky-100 text-sky-500">{plan.pages} pages</span>}
                {plan.childName && <span className="chip bg-sun-100 text-sun-500">For {plan.childName}</span>}
              </div>
              <div><p className="label">Ideas</p><ul className="space-y-1.5 text-sm text-ink-soft">{plan.ideas.map((i) => <li key={i}>✨ {i}</li>)}</ul></div>
              <Link href={studioHref(plan)} className="btn-primary w-full py-3">Open in studio &amp; customise →</Link>
              <p className="text-xs text-ink-mute">{source === "ai" ? "Planned by our AI assistant, then checked by our kid-safety filter." : "Planned with our smart template engine (AI is offline or not configured) using our original illustration library."}</p>
            </div>
            <div className="card p-6">
              <p className="mb-3 font-display font-bold">Instant preview</p>
              {preview.stickers.length > 0 ? <div className="grid grid-cols-2 gap-4">{preview.stickers.map((s) => <StickerThumb key={s.id} design={s} />)}</div>
                : <div className="grid grid-cols-3 gap-3">{preview.pages.map((s, i) => <div key={i} className="overflow-hidden rounded-md bg-white page-shadow"><SvgView svg={s} /></div>)}</div>}
              <p className="mt-3 text-xs text-ink-mute">Uses illustrations: {[...new Set(THEMES[plan.theme]?.art ?? [])].map((a) => ART[a]?.name).join(", ")}</p>
            </div>
          </motion.div>
        )}
        {!plan && !busy && !blocked && (
          <div className="grid gap-4 sm:grid-cols-3">
            {[["🛡️", "Kid-safe filter", "Every request is checked for age-appropriateness and copyrighted characters."], ["🎨", "Original art", "Built from our own illustration library — or new AI art when enabled."], ["🧑‍🏫", "Age-matched", "Difficulty and content adapt to ages 2–4, 5–7, 8–10 and 11–12."]].map(([e, t, d]) => (
              <div key={t} className="card p-6 text-center"><p className="text-4xl">{e}</p><p className="mt-2 font-display text-lg font-bold">{t}</p><p className="text-sm text-ink-soft">{d}</p></div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
