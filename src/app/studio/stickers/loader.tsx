"use client";
import dynamic from "next/dynamic";
import { Spinner } from "@/components/ui";
export const StickerStudioLoader = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <div className="card grid h-[520px] place-items-center text-lav-400"><Spinner className="h-10 w-10" /></div>,
});
