import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { filterProducts, TYPE_LABELS } from "@/lib/catalog";
import { THEMES } from "@/lib/art";
import { ProductCard } from "@/components/product-card";
import { Empty } from "@/components/ui";

export const metadata: Metadata = { title: "Kids' Creative Shop" };
export const dynamic = "force-dynamic";

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const products = filterProducts(db.all("products"), q);
  const cats = db.all("categories").sort((a, b) => a.order - b.order);
  const link = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ ...q, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/shop${p.toString() ? `?${p}` : ""}`;
  };
  const Pill = ({ on, href, children }: { on: boolean; href: string; children: React.ReactNode }) => <Link href={href} className={`pill-tab inline-block ${on ? "pill-on" : "pill-off"}`}>{children}</Link>;
  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">Kids&apos; Creative Shop</p>
          <h1 className="section-title">Printables &amp; gifts 🛍️</h1>
        </div>
        <form action="/shop" className="flex w-full max-w-md gap-2">
          {Object.entries(q).filter(([k, v]) => k !== "q" && v).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <input name="q" defaultValue={q.q} placeholder="Search colouring books, stickers…" className="input" aria-label="Search products" />
          <button className="btn-primary">Search</button>
        </form>
      </div>
      {q.amazon === "unavailable" && <p className="mb-4 rounded-2xl bg-sun-50 p-3 text-sm">That Amazon listing isn&apos;t available right now — try another product.</p>}
      <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className="space-y-5">
          <div className="card space-y-2 p-4">
            <h3 className="font-display font-bold">Category</h3>
            <div className="flex flex-wrap gap-1.5 lg:flex-col lg:items-start">
              <Pill on={!q.type} href={link({ type: undefined })}>All</Pill>
              {cats.map((c) => <Pill key={c.id} on={q.type === c.slug} href={link({ type: c.slug })}>{c.emoji} {c.name}</Pill>)}
            </div>
          </div>
          <div className="card space-y-2 p-4">
            <h3 className="font-display font-bold">Age</h3>
            <div className="flex flex-wrap gap-1.5">{["2-4", "5-7", "8-10", "11-12"].map((a) => <Pill key={a} on={q.age === a} href={link({ age: q.age === a ? undefined : a })}>{a}</Pill>)}</div>
          </div>
          <div className="card space-y-2 p-4">
            <h3 className="font-display font-bold">Format</h3>
            <div className="flex flex-wrap gap-1.5">
              <Pill on={!q.format} href={link({ format: undefined })}>Any</Pill>
              <Pill on={q.format === "digital"} href={link({ format: "digital" })}>⬇ Download</Pill>
              <Pill on={q.format === "physical"} href={link({ format: "physical" })}>📦 Physical</Pill>
            </div>
          </div>
          <div className="card space-y-2 p-4">
            <h3 className="font-display font-bold">Theme</h3>
            <div className="flex flex-wrap gap-1.5">{Object.entries(THEMES).map(([k, t]) => <Pill key={k} on={q.theme === k} href={link({ theme: q.theme === k ? undefined : k })}>{t.emoji} {t.label}</Pill>)}</div>
          </div>
        </aside>
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-ink-soft"><strong className="text-ink">{products.length}</strong> product{products.length === 1 ? "" : "s"}{q.type ? ` in ${TYPE_LABELS[q.type.split(",")[0]] ?? "results"}` : ""}{q.q ? ` for “${q.q}”` : ""}</p>
            <div className="flex flex-wrap gap-1.5 text-sm">
              {[["popular", "Popular"], ["newest", "Newest"], ["rating", "Top rated"], ["price-asc", "Price ↑"], ["price-desc", "Price ↓"]].map(([v, l]) => <Pill key={v} on={(q.sort ?? "popular") === v} href={link({ sort: v })}>{l}</Pill>)}
            </div>
          </div>
          {products.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{products.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
          ) : <Empty emoji="🔍" title="No matches yet" text="Try removing a filter or searching for something else." action={<Link href="/shop" className="btn-ghost">Clear filters</Link>} />}
        </section>
      </div>
    </div>
  );
}
