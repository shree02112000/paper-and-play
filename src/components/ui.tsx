"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { artSvg, starPath, type ArtMode } from "@/lib/art";

/** Renders one of our own (trusted, code-authored) vector illustrations inline. */
export function Art({ name, mode = "color", className = "" }: { name: string; mode?: ArtMode; className?: string }) {
  return <span className={`svg-fit inline-block ${className}`} aria-hidden dangerouslySetInnerHTML={{ __html: artSvg(name, mode) }} />;
}

/** Renders a generated page SVG (our own generator output; user text is escaped in the generators). */
export function SvgView({ svg, className = "" }: { svg: string; className?: string }) {
  return <div className={`svg-fit ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** Paper & Play wordmark: black rounded lowercase type with a yellow "&" badge. */
export function Logo({ small = false, light = false }: { small?: boolean; light?: boolean }) {
  const size = small ? "text-xl" : "text-[26px]";
  const dot = small ? "h-7 w-7 text-base" : "h-9 w-9 text-xl";
  return (
    <span className={`inline-flex items-center font-logo font-bold lowercase leading-none tracking-tight ${size} ${light ? "text-white" : "text-ink"}`} aria-label="Paper & Play">
      <span aria-hidden>paper</span>
      <span aria-hidden className={`mx-0.5 grid place-items-center rounded-full bg-brand font-logo font-bold text-white ${dot}`}>&amp;</span>
      <span aria-hidden>play</span>
    </span>
  );
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div role="dialog" aria-modal aria-label={title} onMouseDown={(e) => e.stopPropagation()} initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            className={`card max-h-[90vh] w-full overflow-y-auto p-6 sm:p-8 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="font-display text-2xl font-bold">{title}</h2>
              <button onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lav-50 text-lg hover:bg-lav-100" aria-label="Close">✕</button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Stars({ value, size = "text-sm" }: { value: number; size?: string }) {
  return <span className={`${size} tracking-tight text-sun-400`} aria-label={`${value} out of 5 stars`}>{"★★★★★".slice(0, Math.round(value))}<span className="text-lav-100">{"★★★★★".slice(Math.round(value))}</span></span>;
}

export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-[3px] border-current border-r-transparent ${className}`} aria-label="Loading" />;
}

export function Floaters() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <svg className="absolute left-[4%] top-[12%] h-10 w-10 animate-float text-sun-300" viewBox="0 0 40 40"><path d={starPath(20, 20, 18, 8)} fill="currentColor" /></svg>
      <svg className="absolute right-[8%] top-[18%] h-7 w-7 animate-float text-pink-300 [animation-delay:1s]" viewBox="0 0 40 40"><path d={starPath(20, 20, 18, 8)} fill="currentColor" /></svg>
      <svg className="absolute bottom-[14%] left-[10%] h-8 w-8 animate-float text-mint-300 [animation-delay:2s]" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="currentColor" /></svg>
      <svg className="absolute bottom-[22%] right-[5%] h-9 w-9 animate-float text-sky-300 [animation-delay:1.5s]" viewBox="0 0 40 40"><path d="M20 36 C6 26 2 18 6 11 C10 4 18 5 20 11 C22 5 30 4 34 11 C38 18 34 26 20 36Z" fill="currentColor" /></svg>
    </div>
  );
}

export function Empty({ emoji, title, text, action }: { emoji: string; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-2 p-10 text-center">
      <div className="text-5xl">{emoji}</div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="max-w-sm text-ink-soft">{text}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
