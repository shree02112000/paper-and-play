import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatINR, TYPE_LABELS } from "@/lib/catalog";
import { MARKETPLACES } from "@/lib/amazon";
import { Art, Stars } from "@/components/ui";
import { FormatBadge, ProductCard } from "@/components/product-card";
import { ProductActions, ProductPreview, ReviewForm } from "./client";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = db.find("products", (x) => x.slug === slug);
  return { title: p?.title ?? "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = db.find("products", (x) => x.slug === slug && x.active);
  if (!p) notFound();
  const reviews = db.filter("reviews", (r) => r.productId === p.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const related = db.filter("products", (x) => x.active && x.id !== p.id && (x.theme === p.theme || x.type === p.type)).slice(0, 4);
  const studio = p.type === "colouring-book" ? `/studio/colouring?theme=${p.theme}` : p.type.includes("sticker") ? `/studio/stickers?theme=${p.theme}` : p.type === "worksheet-pack" ? "/studio/worksheets" : "/studio/activity-books";
  return (
    <div className="container-x py-8">
      <nav className="mb-4 text-sm text-ink-mute"><Link href="/shop" className="hover:text-pink-500">Shop</Link> / <Link href={`/shop?type=${p.type}`} className="hover:text-pink-500">{TYPE_LABELS[p.type]}</Link> / <span className="text-ink">{p.title}</span></nav>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="relative grid aspect-square place-items-center overflow-hidden rounded-5xl" style={{ background: p.color }}>
            <div className="dots-bg absolute inset-0 opacity-60" />
            <Art name={p.art} className="relative w-3/5 animate-float" />
          </div>
          {p.generator && <ProductPreview spec={p.generator} title={p.title} />}
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-lav-400">{TYPE_LABELS[p.type]} • Ages {p.ages.join(", ")}</p>
          <h1 className="mt-1 font-display text-4xl font-bold">{p.title}</h1>
          <div className="mt-2 flex items-center gap-2 text-ink-soft"><Stars value={p.rating} size="text-lg" /> {p.rating} • {p.reviewCount} reviews</div>
          <div className="mt-4"><FormatBadge p={p} /></div>
          {p.fulfilment !== "physical" && (
            <p className="mt-5 font-display text-4xl font-bold">{formatINR(p.price)} {p.mrp && p.price > 0 && <span className="text-xl font-normal text-ink-mute line-through">{formatINR(p.mrp)}</span>}</p>
          )}
          <p className="mt-4 text-lg text-ink-soft">{p.description}</p>
          <ul className="mt-4 space-y-1.5">{p.highlights.map((h) => <li key={h} className="flex gap-2"><span>⭐</span>{h}</li>)}</ul>
          <ProductActions product={p} studio={p.personalisable || p.generator ? studio : undefined} />
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl bg-mint-50 p-4 text-sm"><strong>⬇ Downloadable</strong><p className="text-ink-soft">{p.fulfilment === "physical" ? "Not available as a download." : "PDF in your account right after checkout. Print at home, A4 or Letter."}</p></div>
            <div className="rounded-3xl bg-sun-50 p-4 text-sm"><strong>📦 Physical</strong><p className="text-ink-soft">{p.amazon?.length ? `Sold & shipped by Amazon sellers on ${p.amazon.map((o) => MARKETPLACES[o.marketplace]?.label).join(", ")}. Price shown on Amazon.` : "Download only — print at home or at a print shop."}</p></div>
          </div>
        </div>
      </div>

      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="section-title mb-4">Reviews</h2>
          <div className="space-y-3">
            {reviews.length ? reviews.map((r) => (
              <article key={r.id} className="card p-5"><div className="flex items-center justify-between"><strong className="font-display">{r.name}</strong><Stars value={r.rating} /></div><p className="mt-1 text-ink-soft">{r.text}</p><p className="mt-1 text-xs text-ink-mute">{new Date(r.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p></article>
            )) : <p className="text-ink-soft">No reviews yet — be the first!</p>}
          </div>
        </div>
        <ReviewForm slug={p.slug} />
      </section>

      {related.length > 0 && <section className="mt-16"><h2 className="section-title mb-6">You might also like</h2><div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r, i) => <ProductCard key={r.id} p={r} i={i} />)}</div></section>}
    </div>
  );
}
