import type { GeneratorSpec } from "./types";
import { bookPages, themePages } from "./colouring";
import { worksheetById } from "./worksheets";
import { BOOK_PRESETS, renderActivity, renderActivityCover } from "./activity";
import { STICKER_TEMPLATES, blankSticker, uid, type StickerSheet, type StickerDesign } from "./stickers";
import { sheetSvg } from "./sticker-svg";
import { THEMES } from "./art";

/** Turn a product's generator spec into printable page SVGs (used for previews and purchased downloads). */
export function productPages(spec: GeneratorSpec, title: string, childName = ""): string[] {
  const theme = spec.theme ?? "animals";
  if (spec.kind === "colouring") {
    const pages = themePages(theme, spec.pages ?? 12).slice(0, spec.pages ?? 12);
    return bookPages({ title, childName, theme, age: "5-7", seed: 42, pages });
  }
  if (spec.kind === "worksheet") return (spec.worksheets ?? ["alphabet-tracing"]).map((w, i) => worksheetById(w).render({ seed: 300 + i * 41, level: spec.level ?? 1, childName: childName || undefined }));
  if (spec.kind === "activity") {
    const preset = BOOK_PRESETS.find((b) => b.id === spec.preset) ?? BOOK_PRESETS[0];
    const acts = [...preset.activities, ...preset.activities].slice(0, Math.max(preset.activities.length, 10));
    return [renderActivityCover(title, childName, theme), ...acts.map((t, i) => renderActivity({ type: t, seed: 700 + i * 29 }, theme, spec.level ?? 2, childName || undefined))];
  }
  // sticker sheet: themed art stickers plus reward/name templates
  const arts = (THEMES[theme] ?? THEMES.unicorns).art;
  const bgs = ["#FFE0EC", "#ECE4FF", "#D6F7E8", "#DBF0FF", "#FFF4C2", "#FFE7D6"];
  const shapes = ["circle", "star", "heart", "cloud", "flower", "square"];
  const stickers: StickerDesign[] = [...new Set(arts)].map((a, i) => ({ ...blankSticker(), shape: shapes[i % shapes.length], bg: bgs[i % bgs.length], elements: [{ id: uid(), type: "art" as const, art: a, x: 200, y: 205, rotation: 0, scale: 1.25 }] }));
  stickers.push(STICKER_TEMPLATES.find((t) => t.id === "reward-star")!.design());
  const sheet: StickerSheet = { paper: "a4", sizeMm: 38, gapMm: 5, stickers, slots: [] };
  return [sheetSvg(sheet)];
}
