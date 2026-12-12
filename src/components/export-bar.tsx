"use client";
import { useState } from "react";
import { Download, Printer, Save, Package, FileImage } from "lucide-react";
import { PAPER, downloadPdf, printPages, svgToPng, logDownload, type PaperSize } from "@/lib/pdf";
import { PrintBuyModal } from "./print-buy";
import { Spinner } from "./ui";
import { useToast } from "./providers";

export function ExportBar({ getPages, filename, title, kind, onSave, saving }: {
  getPages: () => string[]; filename: string; title: string; kind: "colouring" | "worksheets" | "activity"; onSave?: () => void; saving?: boolean;
}) {
  const [size, setSize] = useState<PaperSize>("a4");
  const [bleed, setBleed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState("");
  const [printOpen, setPrintOpen] = useState(false);
  const toast = useToast();
  const kindLog = kind === "worksheets" ? "worksheet" : kind;

  const pdf = async (withBleed = bleed) => {
    setBusy("pdf");
    try {
      const pages = getPages();
      await downloadPdf(pages, { size, bleed: withBleed, dpi: 300, filename: `${filename}.pdf`, onProgress: (d, t) => setProgress(`${d}/${t}`) });
      logDownload({ title, kind: kindLog, format: "pdf" });
      toast(`PDF ready — ${pages.length} page${pages.length > 1 ? "s" : ""} 🎉`);
    } catch (e) { toast((e as Error).message || "Could not create the PDF", "error"); } finally { setBusy(null); setProgress(""); }
  };
  return (
    <div className="card flex flex-col gap-4 p-5 no-print">
      <div className="grid grid-cols-2 gap-3">
        <label><span className="label">Paper size</span>
          <select className="input" value={size} onChange={(e) => setSize(e.target.value as PaperSize)}>{Object.entries(PAPER).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        </label>
        <label className="flex items-end gap-2 pb-3 text-sm font-semibold text-ink-soft"><input type="checkbox" className="h-5 w-5 accent-lav-500" checked={bleed} onChange={(e) => setBleed(e.target.checked)} /> 3 mm bleed + crop marks</label>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <button className="btn-primary" onClick={() => pdf()} disabled={!!busy}>{busy === "pdf" ? <><Spinner /> Building {progress}</> : <><Download className="h-4 w-4" /> Download PDF</>}</button>
        <button className="btn-ghost" disabled={!!busy} onClick={async () => { setBusy("png"); try { const p = getPages(); await svgToPng(p[0], `${filename}-page1.png`, 2480, "#ffffff"); logDownload({ title, kind: kindLog, format: "png" }); toast("PNG downloaded"); } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(null); } }}><FileImage className="h-4 w-4" /> PNG (page 1)</button>
        <button className="btn-ghost" disabled={!!busy} onClick={() => { try { printPages(getPages()); logDownload({ title, kind: kindLog, format: "print" }); } catch (e) { toast((e as Error).message, "error"); } }}><Printer className="h-4 w-4" /> Print</button>
        {onSave && <button className="btn-lav" onClick={onSave} disabled={saving}>{saving ? <Spinner /> : <Save className="h-4 w-4" />} Save to account</button>}
      </div>
      <button className="btn-amazon w-full" onClick={() => setPrintOpen(true)}><Package className="h-4 w-4" /> Get it printed / Print &amp; Buy</button>
      <PrintBuyModal open={printOpen} onClose={() => setPrintOpen(false)} kind={kind} busy={busy === "pdf"} onDownload={() => pdf(true)} />
    </div>
  );
}
