"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SvgView } from "./ui";

/** Big page preview with thumbnails strip. */
export function BookPreview({ pages, labels }: { pages: string[]; labels?: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (i >= pages.length) setI(Math.max(0, pages.length - 1)); }, [pages.length, i]);
  if (!pages.length) return null;
  return (
    <div className="card p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lav-50 hover:bg-lav-100 disabled:opacity-30" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Previous page"><ChevronLeft /></button>
        <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-lg bg-white page-shadow"><SvgView svg={pages[i]} /></div>
        <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lav-50 hover:bg-lav-100 disabled:opacity-30" disabled={i >= pages.length - 1} onClick={() => setI(i + 1)} aria-label="Next page"><ChevronRight /></button>
      </div>
      <p className="mt-3 text-center text-sm font-semibold text-ink-mute">{labels?.[i] ?? `Page ${i + 1}`} • {i + 1} of {pages.length}</p>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {pages.map((p, k) => (
          <button key={k} onClick={() => setI(k)} className={`w-16 shrink-0 overflow-hidden rounded-md bg-white transition ${k === i ? "ring-4 ring-pink-300" : "ring-1 ring-lav-100 opacity-80 hover:opacity-100"}`} aria-label={`Go to page ${k + 1}`}>
            <SvgView svg={p} />
          </button>
        ))}
      </div>
    </div>
  );
}
