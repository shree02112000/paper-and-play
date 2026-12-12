import type { Metadata } from "next";
import { Suspense } from "react";
import { StickerStudioLoader } from "./loader";
export const metadata: Metadata = { title: "Sticker Creator Studio" };
export default function Page() {
  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">Sticker Creator Studio</p>
        <h1 className="section-title">Design your own stickers 🌈</h1>
        <p className="mt-1 text-ink-soft">Pick a template or start fresh. Drag, resize and rotate anything — then build a whole sticker sheet and print it.</p>
      </div>
      <Suspense><StickerStudioLoader /></Suspense>
    </div>
  );
}
