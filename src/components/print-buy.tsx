"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Modal, Spinner } from "./ui";
import { api } from "./providers";

type AmazonLinkLite = { id: string; label: string; category: string; marketplace: string };
const STEPS = ["Design", "Preview", "Choose print", "Print-ready file", "Shop on Amazon"];

/**
 * The "Print & Buy" step shared by every studio. Honest by design: we generate the print-ready file,
 * then offer (a) printing at home or a local/online print shop and (b) Amazon for supplies and
 * ready-made printed products. We never claim Amazon prints the customer's custom file.
 */
export function PrintBuyModal({ open, onClose, kind, onDownload, busy }: {
  open: boolean; onClose: () => void; kind: "stickers" | "colouring" | "worksheets" | "activity"; onDownload: () => Promise<void> | void; busy?: boolean;
}) {
  const [links, setLinks] = useState<AmazonLinkLite[] | null>(null);
  const [step, setStep] = useState(2);
  useEffect(() => { if (open && !links) api<{ amazonLinks: AmazonLinkLite[] }>("/api/content").then((r) => setLinks(r.amazonLinks)).catch(() => setLinks([])); }, [open, links]);
  const supplies = (links ?? []).filter((l) => kind === "stickers" ? /sticker/i.test(l.label) || l.category === "Art supplies" : true);
  const media = kind === "stickers" ? "printable sticker paper (glossy or matte vinyl)" : "100–120 gsm paper; spiral-bind or staple for a booklet";
  return (
    <Modal open={open} onClose={onClose} title="Print & Buy 📦" wide>
      <ol className="mb-6 flex flex-wrap gap-2 text-xs font-semibold">
        {STEPS.map((s, i) => <li key={s} className={`chip ${i <= step ? "bg-lav-500 text-white" : "bg-lav-50 text-ink-mute"}`}>{i + 1}. {s}</li>)}
      </ol>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl bg-mint-50 p-5 ring-1 ring-mint-200">
          <h3 className="font-display text-lg font-bold">1. Get your print-ready file</h3>
          <p className="mt-1 text-sm text-ink-soft">High-resolution 300 DPI PDF with optional 3 mm bleed and crop marks — the format professional print shops ask for. Use {media}.</p>
          <button className="btn-mint mt-4 w-full" disabled={busy} onClick={async () => { await onDownload(); setStep(3); }}>{busy ? <><Spinner /> Preparing…</> : "Download print-ready PDF"}</button>
          <p className="mt-3 text-xs text-ink-mute">Then print at home, or take it to any local print shop or online print service (e.g. photo/print stores in your city).</p>
        </div>
        <div className="rounded-3xl bg-sun-50 p-5 ring-1 ring-sun-200">
          <h3 className="font-display text-lg font-bold">2. Shop supplies & printed books on Amazon.in</h3>
          <p className="mt-1 text-sm text-ink-soft">Paper, sticker sheets, crayons and binding — plus our ready-made printed books where available.</p>
          <div className="mt-3 grid gap-2">
            {links === null ? <Spinner className="h-5 w-5 text-sun-500" /> : supplies.slice(0, 4).map((l) => (
              <a key={l.id} onClick={() => setStep(4)} href={`/api/amazon/go?link=${l.id}`} target="_blank" rel="nofollow sponsored noopener" className="flex items-center justify-between rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold ring-1 ring-sun-200 hover:ring-sun-400">
                {l.label} <span className="text-xs text-ink-mute">Amazon.in ↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 rounded-3xl bg-lav-50 p-4 text-sm text-ink-soft">
        <strong className="text-ink">Good to know:</strong> Amazon doesn't print personalised files sent from other websites, so your custom design is printed by you or a print shop of your choice. Amazon links are affiliate links — they cost you nothing extra. <Link href="/print-and-buy" className="font-semibold text-lav-500 underline">How Print &amp; Buy works</Link>
      </div>
    </Modal>
  );
}
