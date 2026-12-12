"use client";
/**
 * Client-side export pipeline: SVG pages -> high-resolution raster -> PDF.
 * Supports A4 and US Letter, optional 3 mm bleed with crop marks for professional printing.
 */
import { jsPDF } from "jspdf";
import { svgDataUrl } from "./art";

export type PaperSize = "a4" | "letter";
export const PAPER: Record<PaperSize, { w: number; h: number; label: string }> = {
  a4: { w: 210, h: 297, label: "A4 (210 × 297 mm)" },
  letter: { w: 215.9, h: 279.4, label: "US Letter (8.5 × 11 in)" },
};

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not render page image"));
    img.src = src;
  });
}

/** Rasterise an SVG string at the requested pixel width. Transparent unless background given. */
export async function svgToCanvas(svg: string, pxWidth: number, background?: string) {
  const img = await loadImage(svgDataUrl(svg));
  const ratio = (img.naturalHeight || img.height) / (img.naturalWidth || img.width) || 842 / 595;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(pxWidth);
  canvas.height = Math.round(pxWidth * ratio);
  const ctx = canvas.getContext("2d")!;
  if (background) { ctx.fillStyle = background; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function svgToPng(svg: string, filename: string, pxWidth = 2480, background?: string) {
  const canvas = await svgToCanvas(svg, pxWidth, background);
  downloadDataUrl(canvas.toDataURL("image/png"), filename);
}

export interface PdfOptions { size: PaperSize; bleed?: boolean; dpi?: 150 | 300; filename: string; onProgress?: (done: number, total: number) => void }

function cropMarks(doc: jsPDF, w: number, h: number, b: number) {
  doc.setDrawColor(0); doc.setLineWidth(0.15);
  // trim marks drawn only inside the bleed area, pointing away from each trim corner
  for (const [x, y] of [[b, b], [w + b, b], [b, h + b], [w + b, h + b]]) {
    const sx = x === b ? -1 : 1, sy = y === b ? -1 : 1;
    doc.line(x, y + sy * 0.5, x, y + sy * b);
    doc.line(x + sx * 0.5, y, x + sx * b, y);
  }
}

/** Build a multi-page PDF from SVG strings (or pre-rendered canvases). Returns the jsPDF doc. */
export async function pagesToPdf(pages: (string | HTMLCanvasElement)[], opts: PdfOptions) {
  const paper = PAPER[opts.size];
  const bleed = opts.bleed ? 3 : 0;
  const pw = paper.w + bleed * 2, ph = paper.h + bleed * 2;
  const doc = new jsPDF({ unit: "mm", format: [pw, ph], orientation: "portrait", compress: true });
  const px = Math.round(((paper.w / 25.4) * (opts.dpi ?? 300)));
  for (let i = 0; i < pages.length; i++) {
    if (i > 0) doc.addPage([pw, ph], "portrait");
    const canvas = typeof pages[i] === "string" ? await svgToCanvas(pages[i] as string, px, "#ffffff") : (pages[i] as HTMLCanvasElement);
    // fit page art inside trim area keeping aspect ratio (A4-proportioned art on Letter gets centred)
    const ar = canvas.height / canvas.width;
    let w = paper.w, h = paper.w * ar;
    if (h > paper.h) { h = paper.h; w = paper.h / ar; }
    const x = bleed + (paper.w - w) / 2, y = bleed + (paper.h - h) / 2;
    doc.addImage(canvas.toDataURL("image/png"), "PNG", x, y, w, h, undefined, "FAST");
    if (bleed) cropMarks(doc, paper.w, paper.h, bleed);
    opts.onProgress?.(i + 1, pages.length);
    await new Promise((r) => setTimeout(r, 0));
  }
  return doc;
}

export async function downloadPdf(pages: (string | HTMLCanvasElement)[], opts: PdfOptions) {
  const doc = await pagesToPdf(pages, opts);
  doc.save(opts.filename);
}

export async function printPages(pages: string[]) {
  const w = window.open("", "_blank");
  if (!w) throw new Error("Please allow pop-ups to print.");
  w.document.write(`<!doctype html><html><head><title>Print</title><style>@page{size:auto;margin:0}body{margin:0}img{width:100%;display:block;page-break-after:always}</style></head><body>${pages
    .map((s) => `<img src="${svgDataUrl(s)}"/>`).join("")}<script>window.onload=()=>{setTimeout(()=>{window.print()},300)}</script></body></html>`);
  w.document.close();
}

export async function logDownload(entry: { title: string; kind: string; format: string; designId?: string }) {
  try { await fetch("/api/downloads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(entry) }); } catch { /* history is best-effort */ }
}
