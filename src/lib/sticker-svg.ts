import { artInner } from "./art";
import { esc } from "./rand";
import { STICKER_SHAPES, STICKER_FONTS, sheetGrid, type StickerDesign, type StickerSheet } from "./stickers";

const fontCss = (id?: string) => (STICKER_FONTS.find((f) => f.id === id)?.css ?? STICKER_FONTS[0].css).replace("var(--font-display), ", "'Fredoka','Comic Sans MS',");

/** Inner markup for a sticker drawn in a 400x400 box. Used for thumbnails, PNG and sheet export. */
export function stickerInner(d: StickerDesign, uidPrefix = "s") {
  const shape = STICKER_SHAPES[d.shape] ?? STICKER_SHAPES.circle;
  const gid = `${uidPrefix}g`, cid = `${uidPrefix}c`;
  const fill = d.bg2 ? `url(#${gid})` : d.bg;
  const els = d.elements.map((el) => {
    const tr = `translate(${el.x} ${el.y}) rotate(${el.rotation}) scale(${el.scale})`;
    if (el.type === "text") return `<text transform="${tr}" text-anchor="middle" dominant-baseline="central" font-family="${esc(fontCss(el.font))}" font-weight="700" font-size="${el.fontSize ?? 40}" fill="${el.fill ?? "#1A1A1A"}"${el.stroke ? ` stroke="${el.stroke}" stroke-width="${el.strokeWidth ?? 0}" paint-order="stroke"` : ""}>${esc(el.text ?? "")}</text>`;
    if (el.type === "emoji") return `<text transform="${tr}" text-anchor="middle" dominant-baseline="central" font-size="${el.fontSize ?? 60}">${esc(el.text ?? "")}</text>`;
    if (el.type === "art") return `<g transform="${tr} translate(-100 -100)">${artInner(el.art ?? "star", "color", 3)}</g>`;
    if (el.type === "image" && el.src) { const w = el.w ?? 200, h = el.h ?? 200; return `<image transform="${tr}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" href="${esc(el.src)}" preserveAspectRatio="xMidYMid meet"/>`; }
    return "";
  }).join("");
  return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${d.bg}"/><stop offset="1" stop-color="${d.bg2 ?? d.bg}"/></linearGradient>
    <clipPath id="${cid}"><path d="${shape.path}" transform="scale(2)"/></clipPath></defs>
    ${d.whiteEdge ? `<path d="${shape.path}" transform="scale(2)" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>` : ""}
    <path d="${shape.path}" transform="scale(2)" fill="${fill}"/>
    <g clip-path="url(#${cid})">${els}</g>
    <path d="${shape.path}" transform="scale(2)" fill="none" stroke="${d.border}" stroke-width="${d.borderWidth / 2}" stroke-linejoin="round"${d.dashed ? ` stroke-dasharray="6 5"` : ""}/>`;
}

export function stickerSvg(d: StickerDesign, size = 400) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 424 424" width="${size}" height="${size}">${stickerInner(d)}</svg>`;
}

/** Full sticker sheet as an SVG in millimetre units (viewBox), ready for PDF at true size. */
export function sheetSvg(sheet: StickerSheet, cutLines = true) {
  const g = sheetGrid(sheet);
  const items: string[] = [];
  for (let i = 0; i < g.count; i++) {
    const idx = sheet.slots[i] ?? (sheet.stickers.length ? i % sheet.stickers.length : -1);
    const d = sheet.stickers[idx];
    if (!d) continue;
    const col = i % g.cols, row = Math.floor(i / g.cols);
    const x = g.offX + col * (sheet.sizeMm + sheet.gapMm), y = g.offY + row * (sheet.sizeMm + sheet.gapMm);
    const s = sheet.sizeMm / 424;
    items.push(`<g transform="translate(${x} ${y}) scale(${s}) translate(12 12)">${stickerInner(d, `k${i}`)}</g>`);
    if (cutLines) {
      const shape = STICKER_SHAPES[d.shape] ?? STICKER_SHAPES.circle;
      items.push(`<g transform="translate(${x} ${y}) scale(${s}) translate(12 12)"><path d="${shape.path}" transform="scale(2)" fill="none" stroke="#bbb" stroke-width="${0.25 / s}" stroke-dasharray="${2 / s} ${1.5 / s}" stroke-linejoin="round"/></g>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.paper.w} ${g.paper.h}" width="${g.paper.w * 4}" height="${g.paper.h * 4}"><rect width="100%" height="100%" fill="#fff"/>${items.join("")}</svg>`;
}
