"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus } from "lucide-react";
import type { Product, GeneratorSpec } from "@/lib/types";
import { canBuyHere } from "@/lib/catalog";
import { productPages } from "@/lib/product-pages";
import { MARKETPLACES } from "@/lib/amazon";
import { api, useAuth, useCart, useToast, useWishlist } from "@/components/providers";
import { SvgView, Spinner } from "@/components/ui";

export function ProductActions({ product: p, studio }: { product: Product; studio?: string }) {
  const [qty, setQty] = useState(1);
  const cart = useCart(); const toast = useToast(); const wish = useWishlist(); const router = useRouter();
  const saved = wish.ids.includes(p.id);
  return (
    <div className="mt-6 space-y-3">
      {canBuyHere(p) && p.slug !== "personalised-name-stickers" && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full bg-white ring-2 ring-lav-100">
            <button className="grid h-11 w-11 place-items-center" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
            <span className="w-8 text-center font-bold" aria-live="polite">{qty}</span>
            <button className="grid h-11 w-11 place-items-center" onClick={() => setQty(Math.min(20, qty + 1))} aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
          </div>
          <button className="btn-primary flex-1 py-3" onClick={() => { cart.add(p, qty); toast(`Added ${qty} × ${p.title} 🛍️`); }}>Add to cart</button>
          <button className="btn-lav py-3" onClick={() => { cart.add(p, qty); router.push("/cart"); }}>Buy now</button>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {p.amazon?.map((o, i) => (
          <a key={i} href={`/api/amazon/go?product=${p.id}&i=${i}`} target="_blank" rel="nofollow sponsored noopener" className="btn-amazon">{MARKETPLACES[o.marketplace]?.flag} {o.label ?? "View on Amazon"} ↗</a>
        ))}
        {studio && <Link href={studio} className="btn-ghost">✨ {p.slug === "personalised-name-stickers" ? "Start designing" : "Personalise in the studio"}</Link>}
        <button className="btn-ghost" onClick={() => wish.toggle(p.id)} aria-pressed={saved}><Heart className={`h-4 w-4 ${saved ? "fill-pink-400 text-pink-400" : ""}`} /> {saved ? "Saved" : "Wishlist"}</button>
      </div>
      {p.amazon?.length ? <p className="text-xs text-ink-mute">Amazon links are affiliate links. Amazon sells and ships those items; we don&apos;t see or handle that order.</p> : null}
    </div>
  );
}

export function ProductPreview({ spec, title }: { spec: GeneratorSpec; title: string }) {
  const pages = useMemo(() => productPages(spec, title).slice(0, 4), [spec, title]);
  return (
    <div className="card p-4">
      <p className="mb-3 font-display font-bold">Peek inside 👀</p>
      <div className="grid grid-cols-4 gap-2">{pages.map((s, i) => <div key={i} className="overflow-hidden rounded-md bg-white page-shadow"><SvgView svg={s} /></div>)}</div>
    </div>
  );
}

export function ReviewForm({ slug }: { slug: string }) {
  const { user } = useAuth(); const toast = useToast(); const router = useRouter();
  const [rating, setRating] = useState(5); const [text, setText] = useState(""); const [busy, setBusy] = useState(false);
  if (!user) return <div className="card h-fit p-6 text-center"><p className="font-display text-lg font-bold">Tried this product?</p><p className="text-ink-soft">Sign in to leave a review.</p><Link href={`/login?next=/shop/${slug}`} className="btn-lav mt-3">Sign in</Link></div>;
  return (
    <form className="card h-fit space-y-3 p-6" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      try { await api(`/api/products/${slug}/reviews`, { method: "POST", json: { rating, text } }); toast("Thanks for your review! 🌟"); setText(""); router.refresh(); }
      catch (err) { toast((err as Error).message, "error"); } finally { setBusy(false); }
    }}>
      <h3 className="font-display text-lg font-bold">Write a review</h3>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setRating(n)} className={`text-3xl ${n <= rating ? "text-sun-400" : "text-lav-100"}`} aria-label={`${n} stars`} aria-checked={n === rating} role="radio">★</button>)}</div>
      <textarea className="input min-h-[100px]" value={text} onChange={(e) => setText(e.target.value)} maxLength={600} required minLength={5} placeholder="What did your little one think?" />
      <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : "Post review"}</button>
    </form>
  );
}
