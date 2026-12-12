"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Stage, Layer, Path, Group, Image as KImage, Text as KText, Transformer } from "react-konva";
import type Konva from "konva";
import { jsPDF } from "jspdf";
import { Copy, Trash2, Undo2, Redo2, ArrowUp, ArrowDown, Plus, Download, Save, Package, Eye, ImagePlus, Sparkles, Type, Shapes, Smile, LayoutTemplate, Palette } from "lucide-react";
import { ART, ART_KEYS, artDataUrl, THEMES } from "@/lib/art";
import {
  STICKER_SHAPES, STICKER_FONTS, STICKER_TEMPLATES, PASTELS, INKS, EMOJI_GROUPS, SHEET_PAPERS, STICKER_SIZES, sheetGrid, blankSticker, uid,
  type StickerDesign, type StickerEl, type StickerSheet,
} from "@/lib/stickers";
import { sheetSvg } from "@/lib/sticker-svg";
import { svgToCanvas, downloadDataUrl, logDownload } from "@/lib/pdf";
import { api, useAuth, useToast } from "@/components/providers";
import { Art, Modal, Spinner, SvgView } from "@/components/ui";
import { StickerThumb } from "@/components/sticker-thumb";
import { PrintBuyModal } from "@/components/print-buy";

const SIZE = 400;
const DRAFT_KEY = "kcw_sticker_draft";

function useImg(src?: string) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) return;
    const i = new window.Image();
    i.onload = () => setImg(i);
    i.src = src;
  }, [src]);
  return img;
}

function resolveFont(id?: string) {
  const css = (STICKER_FONTS.find((f) => f.id === id) ?? STICKER_FONTS[0]).css;
  if (!css.includes("var(--font-display)")) return css;
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
  return css.replace("var(--font-display)", v || "'Comic Sans MS'");
}

type NodeProps = { el: StickerEl; selected: boolean; onSelect: () => void; onChange: (patch: Partial<StickerEl>) => void; registerNode: (id: string, n: Konva.Node | null) => void };

function ElNode({ el, onSelect, onChange, registerNode }: NodeProps) {
  const artImg = useImg(el.type === "art" ? artDataUrl(el.art ?? "star", "color", 400) : undefined);
  const upImg = useImg(el.type === "image" ? el.src : undefined);
  const textRef = useRef<Konva.Text>(null);
  const common = {
    x: el.x, y: el.y, rotation: el.rotation, scaleX: el.scale, scaleY: el.scale, draggable: true,
    onMouseDown: onSelect, onTap: onSelect,
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => onChange({ x: Math.round(e.target.x()), y: Math.round(e.target.y()) }),
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => { const n = e.target; onChange({ x: Math.round(n.x()), y: Math.round(n.y()), rotation: Math.round(n.rotation()), scale: Math.max(0.1, Number(n.scaleX().toFixed(3))) }); },
    ref: (n: Konva.Node | null) => registerNode(el.id, n),
  };
  useLayoutEffect(() => {
    const t = textRef.current;
    if (t) { t.offsetX(t.width() / 2); t.offsetY(t.height() / 2); t.getLayer()?.batchDraw(); }
  });
  if (el.type === "text" || el.type === "emoji") {
    return <KText {...common} ref={(n) => { textRef.current = n; registerNode(el.id, n); }} text={el.text ?? ""} fontSize={el.fontSize ?? 40} fontStyle={el.type === "text" ? "bold" : "normal"}
      fontFamily={el.type === "text" ? resolveFont(el.font) : "'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"} fill={el.fill ?? "#1A1A1A"}
      stroke={el.stroke} strokeWidth={el.stroke ? el.strokeWidth ?? 0 : 0} fillAfterStrokeEnabled align="center" />;
  }
  if (el.type === "art") return artImg ? <KImage {...common} image={artImg} width={200} height={200} offsetX={100} offsetY={100} /> : null;
  if (el.type === "image") return upImg ? <KImage {...common} image={upImg} width={el.w ?? 200} height={el.h ?? 200} offsetX={(el.w ?? 200) / 2} offsetY={(el.h ?? 200) / 2} /> : null;
  return null;
}

export default function StickerEditor() {
  const toast = useToast();
  const { user } = useAuth();
  const router = useRouter();
  const sp = useSearchParams();
  const [sheet, setSheet] = useState<StickerSheet>(() => ({ paper: "a4", sizeMm: 50, gapMm: 4, stickers: [STICKER_TEMPLATES[0].design()], slots: [] }));
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<"templates" | "shapes" | "text" | "art" | "emoji" | "upload" | "ai">("templates");
  const [designId, setDesignId] = useState<string | null>(null);
  const [title, setTitle] = useState("My sticker sheet");
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const past = useRef<string[]>([]);
  const future = useRef<string[]>([]);
  const stageRef = useRef<Konva.Stage>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const nodes = useRef(new Map<string, Konva.Node>());
  const wrapRef = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  const [extra, setExtra] = useState<{ templates: { id: string; name: string; category: string; data: StickerDesign }[]; uploads: { id: string; name: string; url: string }[] }>({ templates: [], uploads: [] });
  useEffect(() => { api<typeof extra>("/api/content").then((r) => setExtra({ templates: r.templates, uploads: r.uploads })).catch(() => {}); }, []);
  const addUploadedArt = async (url: string) => {
    try {
      // inline as a data URL so exports (which render SVG offline) include it
      const blob = await (await fetch(url)).blob();
      const src = await new Promise<string>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.readAsDataURL(blob); });
      addEl({ type: "image", src, w: 200, h: 200 });
    } catch { toast("Could not load that illustration", "error"); }
  };

  const design = sheet.stickers[active] ?? sheet.stickers[0];
  const sel = design?.elements.find((e) => e.id === selected) ?? null;

  /* ---------- initial load: ?design, ?template, ?prompt art, or local draft ---------- */
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    const dId = sp.get("design"), tId = sp.get("template"), theme = sp.get("theme"), name = sp.get("name");
    if (dId) {
      api<{ design: { id: string; title: string; data: StickerSheet } }>(`/api/designs/${dId}`).then((r) => { setSheet(r.design.data); setTitle(r.design.title); setDesignId(r.design.id); setActive(0); toast("Design loaded — keep creating!", "info"); })
        .catch((e) => toast(e.message, "error"));
      return;
    }
    if (tId) { const t = STICKER_TEMPLATES.find((x) => x.id === tId); if (t) { setSheet((s) => ({ ...s, stickers: [t.design()] })); return; } }
    if (theme && THEMES[theme]) {
      const arts = THEMES[theme].art.slice(0, 4);
      const pal = [["#FFE0EC", "#ECE4FF"], ["#D6F7E8", "#DBF0FF"], ["#FFF4C2", "#FFE7D6"], ["#ECE4FF", "#DBF0FF"]];
      setSheet((s) => ({ ...s, stickers: arts.map((a, i) => ({ ...blankSticker(), name: ART[a].name, shape: ["circle", "star", "heart", "cloud"][i % 4], bg: pal[i][0], bg2: pal[i][1],
        elements: [{ id: uid(), type: "art", art: a, x: 200, y: name ? 175 : 205, rotation: 0, scale: name ? 0.95 : 1.2 }, ...(name ? [{ id: uid(), type: "text" as const, text: name, x: 200, y: 312, rotation: 0, scale: 1, font: "Fredoka", fontSize: 44, fill: "#7C5CE0" }] : [])] })) }));
      setTitle(`${name ? `${name}'s ` : ""}${THEMES[theme].label} stickers`);
      return;
    }
    try { const d = localStorage.getItem(DRAFT_KEY); if (d) { const p = JSON.parse(d); if (p?.stickers?.length) { setSheet(p); toast("Welcome back! We restored your last design.", "info"); } } } catch { /* ignore */ }
  }, [sp, toast]);

  useEffect(() => { const t = setTimeout(() => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(sheet)); } catch { /* quota: large photos */ } }, 600); return () => clearTimeout(t); }, [sheet]);

  /* ---------- responsive stage ---------- */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1.4, el.clientWidth / (SIZE + 40))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---------- transformer follows selection ---------- */
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const n = selected ? nodes.current.get(selected) : undefined;
    tr.nodes(n ? [n] : []);
    tr.getLayer()?.batchDraw();
  });

  /* ---------- mutations with undo ---------- */
  const commit = useCallback((fn: (s: StickerSheet) => StickerSheet) => {
    setSheet((s) => { past.current.push(JSON.stringify(s)); if (past.current.length > 60) past.current.shift(); future.current = []; return fn(s); });
  }, []);
  const updateDesign = useCallback((patch: Partial<StickerDesign>) => commit((s) => ({ ...s, stickers: s.stickers.map((d, i) => (i === active ? { ...d, ...patch } : d)) })), [active, commit]);
  const updateEl = useCallback((id: string, patch: Partial<StickerEl>) => commit((s) => ({ ...s, stickers: s.stickers.map((d, i) => (i === active ? { ...d, elements: d.elements.map((e) => (e.id === id ? { ...e, ...patch } : e)) } : d)) })), [active, commit]);
  const addEl = (el: Omit<StickerEl, "id" | "x" | "y" | "rotation" | "scale"> & Partial<StickerEl>) => {
    const n: StickerEl = { id: uid(), x: 200 + (Math.random() * 40 - 20), y: 200 + (Math.random() * 40 - 20), rotation: 0, scale: 1, ...el } as StickerEl;
    commit((s) => ({ ...s, stickers: s.stickers.map((d, i) => (i === active ? { ...d, elements: [...d.elements, n] } : d)) }));
    setSelected(n.id);
  };
  const removeEl = (id: string) => { commit((s) => ({ ...s, stickers: s.stickers.map((d, i) => (i === active ? { ...d, elements: d.elements.filter((e) => e.id !== id) } : d)) })); setSelected(null); };
  const dupEl = (id: string) => { const e = design.elements.find((x) => x.id === id); if (e) addEl({ ...e, id: uid(), x: e.x + 24, y: e.y + 24 }); };
  const reorder = (id: string, dir: 1 | -1) => commit((s) => ({ ...s, stickers: s.stickers.map((d, i) => {
    if (i !== active) return d;
    const arr = [...d.elements]; const k = arr.findIndex((e) => e.id === id); const j = k + dir;
    if (k < 0 || j < 0 || j >= arr.length) return d;
    [arr[k], arr[j]] = [arr[j], arr[k]]; return { ...d, elements: arr };
  }) }));
  const undo = () => { const p = past.current.pop(); if (p) { setSheet((s) => { future.current.push(JSON.stringify(s)); return JSON.parse(p); }); setSelected(null); } };
  const redo = () => { const f = future.current.pop(); if (f) { setSheet((s) => { past.current.push(JSON.stringify(s)); return JSON.parse(f); }); setSelected(null); } };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.key === "Delete" || e.key === "Backspace") && selected) { e.preventDefault(); removeEl(selected); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && selected) { e.preventDefault(); dupEl(selected); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  /* ---------- sheet management ---------- */
  const grid = useMemo(() => sheetGrid(sheet), [sheet]);
  const addSticker = (d?: StickerDesign) => { commit((s) => ({ ...s, stickers: [...s.stickers, d ?? blankSticker()] })); setActive(sheet.stickers.length); setSelected(null); };
  const removeSticker = (i: number) => {
    if (sheet.stickers.length === 1) { toast("A sheet needs at least one sticker", "info"); return; }
    commit((s) => ({ ...s, stickers: s.stickers.filter((_, k) => k !== i), slots: [] }));
    setActive((a) => Math.max(0, a >= i ? a - 1 : a)); setSelected(null);
  };

  /* ---------- exports ---------- */
  const exportPng = async () => {
    const st = stageRef.current; if (!st) return;
    setSelected(null);
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    trRef.current?.nodes([]);
    const url = st.toDataURL({ pixelRatio: 1200 / (SIZE * scale), mimeType: "image/png" });
    downloadDataUrl(url, `${design.name.replace(/\W+/g, "-").toLowerCase() || "sticker"}.png`);
    logDownload({ title: design.name, kind: "sticker", format: "png" });
    toast("Transparent PNG downloaded ✨");
  };
  const buildSheetCanvas = async (dpi = 300) => {
    const p = SHEET_PAPERS[sheet.paper];
    return svgToCanvas(sheetSvg(sheet), (p.w / 25.4) * dpi, "#ffffff");
  };
  const exportSheetPdf = async () => {
    setBusy("pdf");
    try {
      const p = SHEET_PAPERS[sheet.paper];
      const canvas = await buildSheetCanvas(300);
      const doc = new jsPDF({ unit: "mm", format: [p.w, p.h], orientation: "portrait" });
      doc.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, p.w, p.h, undefined, "FAST");
      doc.save(`${title.replace(/\W+/g, "-").toLowerCase()}-sheet.pdf`);
      logDownload({ title, kind: "sticker", format: "pdf" });
      toast(`Print-ready sheet PDF (${grid.count} stickers at ${sheet.sizeMm} mm) 🎉`);
    } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(null); }
  };
  const exportSheetPng = async () => {
    setBusy("png");
    try { const c = await buildSheetCanvas(300); downloadDataUrl(c.toDataURL("image/png"), `${title.replace(/\W+/g, "-").toLowerCase()}-sheet.png`); logDownload({ title, kind: "sticker", format: "png" }); toast("Sheet PNG downloaded"); }
    catch (e) { toast((e as Error).message, "error"); } finally { setBusy(null); }
  };

  const save = async () => {
    if (!user) { toast("Create a free parent account to save designs 💾", "info"); router.push(`/login?next=${encodeURIComponent("/studio/stickers")}`); return; }
    setSaving(true);
    try {
      setSelected(null);
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const thumbnail = stageRef.current?.toDataURL({ pixelRatio: 160 / (SIZE * scale) });
      if (designId) { await api(`/api/designs/${designId}`, { method: "PUT", json: { title, data: sheet, thumbnail } }); toast("Saved changes 💾"); }
      else { const r = await api<{ design: { id: string } }>("/api/designs", { method: "POST", json: { kind: "sticker", title, data: sheet, thumbnail } }); setDesignId(r.design.id); router.replace(`/studio/stickers?design=${r.design.id}`); toast("Saved to your account 💾"); }
    } catch (e) { toast((e as Error).message, "error"); } finally { setSaving(false); }
  };

  /* ---------- upload ---------- */
  const onUpload = async (file?: File) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) { toast("Please choose a PNG, JPG or WEBP image", "error"); return; }
    if (file.size > 8 * 1024 * 1024) { toast("Image is over 8 MB — please choose a smaller one", "error"); return; }
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new window.Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const k = Math.min(1, 700 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      const src = c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.88);
      const w = 220, h = Math.round((220 * c.height) / c.width);
      addEl({ type: "image", src, w, h });
      toast("Photo added — drag the corners to resize");
    } catch { toast("Could not read that image", "error"); } finally { URL.revokeObjectURL(url); }
  };

  /* ---------- AI ---------- */
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiMatches, setAiMatches] = useState<string[]>([]);
  const runAi = async () => {
    if (!user) { toast("Sign in to use AI illustrations", "info"); return; }
    setAiBusy(true); setAiNote(null);
    const words = aiPrompt.toLowerCase();
    const matches = ART_KEYS.filter((k) => words.includes(k) || words.includes(ART[k].name.toLowerCase()) || ART[k].tags.some((t) => words.includes(t.replace(/s$/, ""))));
    try {
      const r = await api<{ image?: string; blocked?: boolean; reason?: string; suggestion?: string; fallback?: boolean; message?: string }>("/api/ai/image", { method: "POST", json: { prompt: aiPrompt } });
      if (r.blocked) { setAiNote(`${r.reason} ${r.suggestion ?? ""}`); setAiMatches([]); }
      else if (r.image) { addEl({ type: "image", src: r.image, w: 240, h: 240 }); setAiNote("Added your new illustration! 🎨"); }
      else { setAiNote(r.message ?? "Here are some matching designs."); setAiMatches(matches.length ? matches : ["star", "heart", "rainbow", "cat", "unicorn", "rocket"]); }
    } catch (e) { setAiNote((e as Error).message); setAiMatches(matches); } finally { setAiBusy(false); }
  };

  if (!design) return null;
  const shapePath = STICKER_SHAPES[design.shape]?.path ?? STICKER_SHAPES.circle.path;
  const TABS = [
    { id: "templates", label: "Templates", icon: LayoutTemplate }, { id: "shapes", label: "Shape", icon: Shapes }, { id: "text", label: "Text", icon: Type },
    { id: "art", label: "Art", icon: Palette }, { id: "emoji", label: "Emoji", icon: Smile }, { id: "upload", label: "Upload", icon: ImagePlus }, { id: "ai", label: "AI", icon: Sparkles },
  ] as const;

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr_300px]">
      {/* LEFT: asset panel */}
      <aside className="card order-2 h-fit p-4 lg:order-1">
        <div className="mb-4 grid grid-cols-4 gap-1.5 sm:grid-cols-7 lg:grid-cols-4">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-bold transition ${tab === t.id ? "bg-lav-500 text-white shadow-pop" : "bg-lav-50 text-ink-soft hover:bg-lav-100"}`}>
              <t.icon className="h-4 w-4" />{t.label}
            </button>
          ))}
        </div>
        <div className="max-h-[520px] overflow-y-auto pr-1">
          {tab === "templates" && (
            <div className="space-y-4">
              {extra.templates.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-mute">✨ New from our studio</p>
                  <div className="grid grid-cols-3 gap-2">
                    {extra.templates.map((t) => (
                      <button key={t.id} title={t.name} className="rounded-2xl bg-pink-50 p-1.5 transition hover:scale-105" onClick={() => { const d = JSON.parse(JSON.stringify(t.data)) as StickerDesign; commit((s) => ({ ...s, stickers: s.stickers.map((x, i) => (i === active ? { ...d, id: x.id } : x)) })); setSelected(null); }}><StickerThumb design={t.data} /></button>
                    ))}
                  </div>
                </div>
              )}
              {Array.from(new Set(STICKER_TEMPLATES.map((t) => t.category))).map((cat) => (
                <div key={cat}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-mute">{cat}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {STICKER_TEMPLATES.filter((t) => t.category === cat).map((t) => (
                      <button key={t.id} title={t.name} className="rounded-2xl bg-lav-50 p-1.5 transition hover:bg-lav-100 hover:scale-105" onClick={() => {
                        const d = t.design();
                        commit((s) => ({ ...s, stickers: s.stickers.map((x, i) => (i === active ? { ...d, id: x.id } : x)) }));
                        setSelected(null); toast(`${t.name} applied — make it yours!`, "info");
                      }}><StickerThumb templateId={t.id} /></button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {tab === "shapes" && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(STICKER_SHAPES).map(([k, s]) => (
                  <button key={k} onClick={() => updateDesign({ shape: k })} className={`flex flex-col items-center gap-1 rounded-2xl p-2 text-xs font-semibold ${design.shape === k ? "bg-lav-100 ring-2 ring-lav-400" : "bg-lav-50 hover:bg-lav-100"}`}>
                    <svg viewBox="-6 -6 212 212" className="h-12 w-12"><path d={s.path} fill={design.bg} stroke="#1A1A1A" strokeWidth="8" /></svg>{s.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-ink-mute">Animal shapes: bear, cat and bunny — perfect for character stickers.</p>
            </div>
          )}
          {tab === "text" && (
            <div className="space-y-2">
              {[["Add a name", "Your Name", 48], ["Add a heading", "Super Star!", 44], ["Add small text", "Class 2B", 26]].map(([l, t, s]) => (
                <button key={l as string} onClick={() => addEl({ type: "text", text: t as string, font: "Fredoka", fontSize: s as number, fill: "#1A1A1A" })} className="w-full rounded-2xl bg-lav-50 px-4 py-3 text-left font-display font-bold hover:bg-lav-100" style={{ fontSize: Number(s) / 2.4 }}>{l}</button>
              ))}
              <p className="pt-2 text-xs font-bold uppercase tracking-wider text-ink-mute">Ready phrases</p>
              <div className="flex flex-wrap gap-1.5">
                {["Great job!", "Happy Birthday!", "Well done", "Super reader", "Kind heart", "Homework ✓", "Thank you!", "Wow!"].map((p) => (
                  <button key={p} onClick={() => addEl({ type: "text", text: p, font: "Fredoka", fontSize: 38, fill: "#E9558E" })} className="chip bg-pink-50 text-pink-500 hover:bg-pink-100">{p}</button>
                ))}
              </div>
            </div>
          )}
          {tab === "art" && (
            <div className="space-y-4">
              {extra.uploads.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-mute">🖼️ Studio illustrations</p>
                  <div className="grid grid-cols-4 gap-2">{extra.uploads.map((u) => <button key={u.id} title={u.name} onClick={() => addUploadedArt(u.url)} className="rounded-2xl bg-lav-50 p-1.5 hover:bg-lav-100"><img src={u.url} alt={u.name} className="aspect-square w-full object-contain" /></button>)}</div>
                </div>
              )}
              {Object.entries(THEMES).filter(([k]) => !["alphabet", "numbers"].includes(k)).map(([k, t]) => (
                <div key={k}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-mute">{t.emoji} {t.label}</p>
                  <div className="grid grid-cols-4 gap-2">
                    {[...new Set(t.art)].map((a) => <button key={a} title={ART[a].name} onClick={() => addEl({ type: "art", art: a, scale: 0.9 })} className="rounded-2xl bg-lav-50 p-1.5 transition hover:scale-110 hover:bg-lav-100"><Art name={a} /></button>)}
                  </div>
                </div>
              ))}
            </div>
          )}
          {tab === "emoji" && (
            <div className="space-y-3">
              {Object.entries(EMOJI_GROUPS).map(([g, list]) => (
                <div key={g}>
                  <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-mute">{g}</p>
                  <div className="grid grid-cols-6 gap-1">{list.map((e) => <button key={g + e} onClick={() => addEl({ type: "emoji", text: e, fontSize: 70 })} className="rounded-xl p-1 text-2xl transition hover:scale-125 hover:bg-lav-50">{e}</button>)}</div>
                </div>
              ))}
            </div>
          )}
          {tab === "upload" && (
            <div className="space-y-3">
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-lav-200 bg-lav-50 p-6 text-center hover:border-lav-400">
                <ImagePlus className="h-8 w-8 text-lav-400" /><span className="font-semibold">Upload a picture</span><span className="text-xs text-ink-mute">PNG, JPG or WEBP up to 8 MB</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { onUpload(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              <p className="rounded-2xl bg-mint-50 p-3 text-xs text-ink-soft">🔒 Photos stay in your browser. They&apos;re only stored if you save the design to your private parent account. Please don&apos;t upload other children&apos;s photos without permission.</p>
            </div>
          )}
          {tab === "ai" && (
            <div className="space-y-3">
              <textarea className="input min-h-[90px]" maxLength={300} placeholder="e.g. a happy dinosaur eating ice cream" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} />
              <button className="btn-lav w-full" disabled={aiBusy || aiPrompt.trim().length < 3} onClick={runAi}>{aiBusy ? <Spinner /> : <Sparkles className="h-4 w-4" />} Create illustration</button>
              {aiNote && <p className="rounded-2xl bg-lav-50 p-3 text-sm text-ink-soft">{aiNote}</p>}
              {aiMatches.length > 0 && <div className="grid grid-cols-4 gap-2">{aiMatches.map((a) => <button key={a} onClick={() => addEl({ type: "art", art: a })} className="rounded-2xl bg-lav-50 p-1.5 hover:bg-lav-100"><Art name={a} /></button>)}</div>}
              <p className="text-xs text-ink-mute">AI art is checked for kid-safety and never copies branded characters.</p>
            </div>
          )}
        </div>
      </aside>

      {/* CENTER: canvas */}
      <section className="order-1 flex flex-col gap-4 lg:order-2">
        <div className="card flex flex-wrap items-center gap-2 p-3">
          <input className="input max-w-[220px] py-1.5" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Design title" />
          <button className="btn-ghost btn-sm" onClick={undo} title="Undo (Ctrl+Z)"><Undo2 className="h-4 w-4" /></button>
          <button className="btn-ghost btn-sm" onClick={redo} title="Redo (Ctrl+Shift+Z)"><Redo2 className="h-4 w-4" /></button>
          <div className="ml-auto flex flex-wrap gap-2">
            <button className="btn-ghost btn-sm" onClick={() => setPreview(true)}><Eye className="h-4 w-4" /> Preview sheet</button>
            <button className="btn-lav btn-sm" onClick={save} disabled={saving}>{saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} Save</button>
          </div>
        </div>
        <div ref={wrapRef} className="card dots-bg relative flex items-center justify-center overflow-hidden p-5" style={{ minHeight: SIZE * scale + 40 }}>
          <Stage ref={stageRef} width={SIZE * scale} height={SIZE * scale} scaleX={scale} scaleY={scale}
            onMouseDown={(e) => { if (e.target === e.target.getStage() || e.target.name() === "bg") setSelected(null); }} onTouchStart={(e) => { if (e.target === e.target.getStage() || e.target.name() === "bg") setSelected(null); }}>
            <Layer>
              {design.whiteEdge && <Path data={shapePath} scaleX={2} scaleY={2} fill="#fff" stroke="#fff" strokeWidth={10} lineJoin="round" shadowColor="#1A1A1A" shadowOpacity={0.18} shadowBlur={16} shadowOffsetY={4} listening={false} />}
              <Path name="bg" data={shapePath} scaleX={2} scaleY={2}
                {...(design.bg2 ? { fillLinearGradientStartPoint: { x: 0, y: 0 }, fillLinearGradientEndPoint: { x: 200, y: 200 }, fillLinearGradientColorStops: [0, design.bg, 1, design.bg2] } : { fill: design.bg })} />
              <Group clipFunc={() => { const p = new Path2D(); p.addPath(new Path2D(shapePath), new DOMMatrix().scale(2)); return [p] as unknown as [Path2D]; }}>
                {design.elements.map((el) => (
                  <ElNode key={el.id} el={el} selected={el.id === selected} onSelect={() => setSelected(el.id)} onChange={(p) => updateEl(el.id, p)}
                    registerNode={(id, n) => { if (n) nodes.current.set(id, n); else nodes.current.delete(id); }} />
                ))}
              </Group>
              <Path data={shapePath} scaleX={2} scaleY={2} stroke={design.border} strokeWidth={design.borderWidth / 2} dash={design.dashed ? [6, 5] : undefined} lineJoin="round" listening={false} />
              <Transformer ref={trRef} rotateEnabled keepRatio enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]} anchorSize={12} anchorCornerRadius={6}
                anchorStroke="#9E7FF5" borderStroke="#9E7FF5" anchorFill="#fff" rotateAnchorOffset={28} boundBoxFunc={(o, n) => (n.width < 16 || n.height < 16 ? o : n)} />
            </Layer>
          </Stage>
          {design.elements.length === 0 && <p className="pointer-events-none absolute bottom-6 text-sm font-semibold text-ink-mute">Add text, art or emoji from the left panel ✨</p>}
        </div>

        {/* sheet strip */}
        <div className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display font-bold">Stickers on this sheet ({sheet.stickers.length} design{sheet.stickers.length > 1 ? "s" : ""} • {grid.count} stickers)</h3>
            <button className="btn-ghost btn-sm" onClick={() => addSticker()}><Plus className="h-4 w-4" /> New sticker</button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {sheet.stickers.map((d, i) => (
              <div key={d.id} className={`group relative w-24 shrink-0 rounded-2xl p-1.5 transition ${i === active ? "bg-lav-100 ring-2 ring-lav-400" : "bg-lav-50 hover:bg-lav-100"}`}>
                <button className="block w-full" onClick={() => { setActive(i); setSelected(null); }} aria-label={`Edit sticker ${i + 1}`}><StickerThumb design={d} /></button>
                <div className="absolute -right-1 -top-1 hidden gap-1 group-hover:flex">
                  <button className="grid h-6 w-6 place-items-center rounded-full bg-white shadow" title="Duplicate" onClick={() => addSticker({ ...JSON.parse(JSON.stringify(d)), id: uid("st") })}><Copy className="h-3 w-3" /></button>
                  <button className="grid h-6 w-6 place-items-center rounded-full bg-white shadow" title="Remove" onClick={() => removeSticker(i)}><Trash2 className="h-3 w-3 text-pink-500" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RIGHT: properties + export */}
      <aside className="order-3 flex flex-col gap-4">
        {sel ? (
          <div className="card space-y-3 p-4">
            <div className="flex items-center justify-between"><h3 className="font-display font-bold capitalize">{sel.type === "art" ? ART[sel.art ?? ""]?.name ?? "Art" : sel.type}</h3>
              <div className="flex gap-1">
                <button className="btn-ghost btn-sm px-2" title="Bring forward" onClick={() => reorder(sel.id, 1)}><ArrowUp className="h-4 w-4" /></button>
                <button className="btn-ghost btn-sm px-2" title="Send backward" onClick={() => reorder(sel.id, -1)}><ArrowDown className="h-4 w-4" /></button>
                <button className="btn-ghost btn-sm px-2" title="Duplicate (Ctrl+D)" onClick={() => dupEl(sel.id)}><Copy className="h-4 w-4" /></button>
                <button className="btn-ghost btn-sm px-2" title="Delete" onClick={() => removeEl(sel.id)}><Trash2 className="h-4 w-4 text-pink-500" /></button>
              </div>
            </div>
            {sel.type === "text" && (<>
              <input className="input" value={sel.text ?? ""} maxLength={40} onChange={(e) => updateEl(sel.id, { text: e.target.value })} aria-label="Text" />
              <select className="input" value={sel.font} onChange={(e) => updateEl(sel.id, { font: e.target.value })} aria-label="Font">{STICKER_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
              <label className="block text-sm font-semibold text-ink-soft">Size<input type="range" min={14} max={90} value={sel.fontSize ?? 40} onChange={(e) => updateEl(sel.id, { fontSize: Number(e.target.value) })} className="w-full accent-lav-500" /></label>
              <div><span className="label">Colour</span><div className="flex flex-wrap gap-1.5">{INKS.map((c) => <button key={c} onClick={() => updateEl(sel.id, { fill: c })} className={`h-7 w-7 rounded-full ring-2 ${sel.fill === c ? "ring-lav-500" : "ring-lav-100"}`} style={{ background: c }} aria-label={`Text colour ${c}`} />)}<input type="color" value={sel.fill ?? "#1A1A1A"} onChange={(e) => updateEl(sel.id, { fill: e.target.value })} className="h-7 w-9 cursor-pointer rounded" aria-label="Custom colour" /></div></div>
              <label className="flex items-center gap-2 text-sm font-semibold text-ink-soft"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={!!sel.stroke} onChange={(e) => updateEl(sel.id, e.target.checked ? { stroke: "#ffffff", strokeWidth: 6 } : { stroke: undefined, strokeWidth: 0 })} /> White outline</label>
            </>)}
            <label className="block text-sm font-semibold text-ink-soft">Rotate<input type="range" min={-180} max={180} value={sel.rotation} onChange={(e) => updateEl(sel.id, { rotation: Number(e.target.value) })} className="w-full accent-lav-500" /></label>
            <label className="block text-sm font-semibold text-ink-soft">Scale<input type="range" min={0.2} max={2.5} step={0.05} value={sel.scale} onChange={(e) => updateEl(sel.id, { scale: Number(e.target.value) })} className="w-full accent-lav-500" /></label>
          </div>
        ) : (
          <div className="card space-y-3 p-4">
            <h3 className="font-display font-bold">Sticker style</h3>
            <input className="input" value={design.name} maxLength={40} onChange={(e) => updateDesign({ name: e.target.value })} aria-label="Sticker name" />
            <div><span className="label">Background</span><div className="flex flex-wrap gap-1.5">{PASTELS.map((c) => <button key={c} onClick={() => updateDesign({ bg: c })} className={`h-7 w-7 rounded-full ring-2 ${design.bg === c ? "ring-lav-500" : "ring-lav-100"}`} style={{ background: c }} aria-label={`Background ${c}`} />)}<input type="color" value={design.bg} onChange={(e) => updateDesign({ bg: e.target.value })} className="h-7 w-9 rounded" aria-label="Custom background" /></div></div>
            <div><span className="label">Gradient blend</span><div className="flex flex-wrap gap-1.5"><button onClick={() => updateDesign({ bg2: undefined })} className={`chip ${!design.bg2 ? "bg-lav-500 text-white" : "bg-lav-50"}`}>None</button>{PASTELS.slice(1, 13).map((c) => <button key={c} onClick={() => updateDesign({ bg2: c })} className={`h-7 w-7 rounded-full ring-2 ${design.bg2 === c ? "ring-lav-500" : "ring-lav-100"}`} style={{ background: `linear-gradient(135deg, ${design.bg}, ${c})` }} aria-label={`Blend ${c}`} />)}</div></div>
            <div><span className="label">Border</span><div className="flex flex-wrap gap-1.5">{INKS.map((c) => <button key={c} onClick={() => updateDesign({ border: c })} className={`h-7 w-7 rounded-full ring-2 ${design.border === c ? "ring-lav-500" : "ring-lav-100"}`} style={{ background: c }} aria-label={`Border ${c}`} />)}</div></div>
            <label className="block text-sm font-semibold text-ink-soft">Border width<input type="range" min={0} max={20} value={design.borderWidth} onChange={(e) => updateDesign({ borderWidth: Number(e.target.value) })} className="w-full accent-lav-500" /></label>
            <div className="flex flex-wrap gap-4 text-sm font-semibold text-ink-soft">
              <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={!!design.dashed} onChange={(e) => updateDesign({ dashed: e.target.checked })} /> Dashed</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={design.whiteEdge} onChange={(e) => updateDesign({ whiteEdge: e.target.checked })} /> White cut edge</label>
            </div>
            <p className="text-xs text-ink-mute">Tip: click any item on the sticker to edit it. Delete key removes it.</p>
          </div>
        )}

        <div className="card space-y-3 p-4">
          <h3 className="font-display font-bold">Sheet &amp; export</h3>
          <div className="grid grid-cols-2 gap-2">
            <label><span className="label">Sheet</span><select className="input py-2" value={sheet.paper} onChange={(e) => commit((s) => ({ ...s, paper: e.target.value as StickerSheet["paper"] }))}>{Object.entries(SHEET_PAPERS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
            <label><span className="label">Sticker size</span><select className="input py-2" value={sheet.sizeMm} onChange={(e) => commit((s) => ({ ...s, sizeMm: Number(e.target.value) }))}>{STICKER_SIZES.map((v) => <option key={v} value={v}>{v} mm</option>)}</select></label>
          </div>
          <p className="text-xs text-ink-mute">{grid.cols} × {grid.rows} = {grid.count} stickers per sheet. Designs repeat in order to fill the sheet.</p>
          <button className="btn-primary w-full" onClick={exportSheetPdf} disabled={!!busy}>{busy === "pdf" ? <Spinner /> : <Download className="h-4 w-4" />} Sheet PDF (print-ready)</button>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost btn-sm" onClick={exportPng}>Sticker PNG</button>
            <button className="btn-ghost btn-sm" onClick={exportSheetPng} disabled={!!busy}>Sheet PNG</button>
          </div>
          <button className="btn-amazon w-full" onClick={() => setPrintOpen(true)}><Package className="h-4 w-4" /> Print &amp; Buy</button>
        </div>
      </aside>

      <Modal open={preview} onClose={() => setPreview(false)} title={`Sheet preview — ${SHEET_PAPERS[sheet.paper].label}`} wide>
        <div className="mx-auto max-w-md rounded-xl bg-white page-shadow"><SvgView svg={preview ? sheetSvg(sheet) : ""} /></div>
        <p className="mt-3 text-center text-sm text-ink-mute">Grey dashed lines are cut guides. Print at 100% scale (&quot;actual size&quot;).</p>
        <div className="mt-4 flex justify-center gap-2"><button className="btn-primary" onClick={exportSheetPdf} disabled={!!busy}>Download PDF</button><button className="btn-ghost" onClick={() => setPreview(false)}>Keep editing</button></div>
      </Modal>
      <PrintBuyModal open={printOpen} onClose={() => setPrintOpen(false)} kind="stickers" busy={busy === "pdf"} onDownload={exportSheetPdf} />
    </div>
  );
}
