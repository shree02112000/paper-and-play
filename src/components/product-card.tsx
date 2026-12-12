"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR, canBuyHere, TYPE_LABELS } from "@/lib/catalog";
import { Art, Stars } from "./ui";
import { useCart, useToast, useWishlist } from "./providers";

export function FormatBadge({ p }: { p: Pick<Product, "fulfilment"> }) {
  if (p.fulfilment === "digital") return <span className="chip bg-mint-100 text-mint-500">⬇ Instant download</span>;
  if (p.fulfilment === "physical") return <span className="chip bg-sun-100 text-sun-500">📦 Physical • on Amazon</span>;
  return <span className="chip bg-sky-100 text-sky-500">⬇ Download + 📦 Amazon</span>;
}

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const cart = useCart();
  const toast = useToast();
  const wish = useWishlist();
  const saved = wish.ids.includes(p.id);
  return (
    <motion.article initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: (i % 4) * 0.06 }}
      className="group card relative flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-glow">
      <button onClick={() => wish.toggle(p.id)} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved}
        className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-soft transition hover:scale-110">
        <Heart className={`h-5 w-5 ${saved ? "fill-pink-400 text-pink-400" : "text-ink-mute"}`} />
      </button>
      <Link href={`/shop/${p.slug}`} className="relative block aspect-[4/3.3] overflow-hidden" style={{ background: p.color }}>
        <div className="dots-bg absolute inset-0 opacity-60" />
        <Art name={p.art} className="absolute left-1/2 top-1/2 w-[58%] -translate-x-1/2 -translate-y-1/2 transition duration-500 group-hover:scale-110 group-hover:rotate-3" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1">
          {p.bestseller && <span className="chip bg-brand text-ink">Bestseller</span>}
          {p.isNew && <span className="chip bg-mint-400 text-white">New</span>}
          {p.personalisable && <span className="chip bg-lav-400 text-white">Personalise</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-lav-400">{TYPE_LABELS[p.type]} • Ages {p.ages.join(", ")}</p>
        <Link href={`/shop/${p.slug}`} className="font-display text-lg font-bold leading-snug hover:text-pink-500">{p.title}</Link>
        <div className="flex items-center gap-2 text-sm text-ink-mute"><Stars value={p.rating} /> {p.rating} ({p.reviewCount})</div>
        <FormatBadge p={p} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <div>
            <span className="font-display text-xl font-bold">{p.fulfilment === "physical" ? "See price" : formatINR(p.price)}</span>
            {p.mrp && p.price > 0 && p.fulfilment !== "physical" && <span className="ml-1.5 text-sm text-ink-mute line-through">{formatINR(p.mrp)}</span>}
          </div>
          {canBuyHere(p) ? (
            p.slug === "personalised-name-stickers"
              ? <Link href="/studio/stickers?template=name-unicorn" className="btn-lav btn-sm">Design</Link>
              : <button className="btn-primary btn-sm" onClick={() => { cart.add(p); toast(`${p.title} added to cart 🛍️`); }}>Add</button>
          ) : (
            <a href={`/api/amazon/go?product=${p.id}`} target="_blank" rel="nofollow sponsored noopener" className="btn-amazon btn-sm">Amazon ↗</a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
