"use client";
import { motion } from "framer-motion";
import { Art } from "./ui";
import { StickerThumb } from "./sticker-thumb";

export function HeroArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]">
      <div className="absolute inset-[8%] rounded-full bg-brand/40 blur-3xl opacity-70" />
      <motion.div initial={{ rotate: -8, y: 30, opacity: 0 }} animate={{ rotate: -6, y: 0, opacity: 1 }} transition={{ type: "spring", delay: 0.1 }}
        className="absolute left-[4%] top-[10%] w-[52%] rounded-[2rem] bg-white p-3 shadow-soft">
        <div className="rounded-[1.4rem] bg-lav-50 p-4"><Art name="unicorn" mode="line" className="w-full" /></div>
        <p className="mt-2 text-center font-display text-sm font-semibold text-ink-soft">Colouring page • ages 5–7</p>
      </motion.div>
      <motion.div initial={{ rotate: 10, y: 40, opacity: 0 }} animate={{ rotate: 6, y: 0, opacity: 1 }} transition={{ type: "spring", delay: 0.25 }}
        className="absolute right-[2%] top-[4%] w-[44%] rounded-[2rem] bg-white p-3 shadow-soft">
        <div className="grid grid-cols-2 gap-2 rounded-[1.4rem] bg-pink-50 p-3">
          {["name-unicorn", "reward-star", "char-bear", "bday-cake"].map((t) => <StickerThumb key={t} templateId={t} />)}
        </div>
        <p className="mt-2 text-center font-display text-sm font-semibold text-ink-soft">Sticker sheet</p>
      </motion.div>
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", delay: 0.4 }}
        className="absolute bottom-[4%] left-[22%] w-[56%] rounded-[2rem] bg-white p-4 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📝</span>
          <div className="flex-1">
            <p className="font-display font-bold">Super Sums</p>
            <div className="mt-1 grid grid-cols-4 gap-1 font-display text-sm text-ink-soft">{["3+4", "5+2", "6+1", "2+7"].map((s) => <span key={s} className="rounded-lg bg-sky-50 py-1 text-center">{s}</span>)}</div>
          </div>
        </div>
      </motion.div>
      <Art name="star" className="absolute bottom-[30%] right-[4%] w-[16%] animate-wiggle" />
      <Art name="rocket" className="absolute bottom-[34%] left-[0%] w-[14%] animate-float" />
    </div>
  );
}
