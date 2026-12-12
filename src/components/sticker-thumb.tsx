"use client";
import { useMemo } from "react";
import { STICKER_TEMPLATES, type StickerDesign } from "@/lib/stickers";
import { stickerSvg } from "@/lib/sticker-svg";

export function StickerThumb({ templateId, design, className = "" }: { templateId?: string; design?: StickerDesign; className?: string }) {
  const svg = useMemo(() => {
    const d = design ?? STICKER_TEMPLATES.find((t) => t.id === templateId)?.design();
    return d ? stickerSvg(d, 400) : "";
  }, [templateId, design]);
  return <div className={`svg-fit drop-shadow-md ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
