"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Pencil, Plus, Upload, Download } from "lucide-react";
import { api, useAuth, useToast } from "@/components/providers";
import { Art, Modal, Spinner } from "@/components/ui";
import { StickerThumb } from "@/components/sticker-thumb";
import { ART_KEYS, THEMES } from "@/lib/art";
import { formatINR, TYPE_LABELS } from "@/lib/catalog";
import { MARKETPLACES } from "@/lib/amazon";
import { STICKER_TEMPLATES, type StickerDesign } from "@/lib/stickers";
import type { Product, Order, PublicUser, AmazonLink, Subscription, AiUsage, Category, Review, Upload as Up, StickerTemplate, SiteContent } from "@/lib/types";

const TABS = [
  ["overview", "📊 Overview"], ["products", "🛍️ Products"], ["colouring", "🖍️ Colouring books"], ["worksheets", "📝 Worksheets"], ["activity", "🧩 Activity books"],
  ["templates", "🌈 Sticker templates"], ["uploads", "🖼️ Illustrations"], ["categories", "🗂️ Categories"], ["orders", "🧾 Orders"], ["users", "👥 Users"],
  ["amazon", "📦 Amazon links"], ["subscriptions", "💌 Subscriptions"], ["content", "✏️ Website content"], ["reviews", "⭐ Reviews"], ["ai", "🤖 AI usage"],
] as const;
type Tab = (typeof TABS)[number][0];

interface Stats {
  totals: Record<string, number>; revenueByDay: { day: string; revenue: number; orders: number }[]; topProducts: { id: string; title: string; qty: number; revenue: number }[];
  downloadsByKind: { kind: string; count: number }[]; config: Record<string, boolean>;
}

function useResource<T>(name: string, enabled = true) {
  const [items, setItems] = useState<T[] | null>(null);
  const load = useCallback(() => { api<{ items: T[] }>(`/api/admin/${name}`).then((r) => setItems(r.items)).catch(() => setItems([])); }, [name]);
  useEffect(() => { if (enabled) load(); }, [load, enabled]);
  return { items, reload: load, setItems };
}

function Th({ children }: { children: React.ReactNode }) { return <th className="whitespace-nowrap p-3 text-xs font-bold uppercase tracking-wider text-ink-mute">{children}</th>; }
function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-lav-50"><tr>{head.map((h) => <Th key={h}>{h}</Th>)}</tr></thead><tbody className="divide-y divide-lav-100">{children}</tbody></table></div>;
}

/* ---------------- Overview ---------------- */
function Overview() {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => { api<Stats>("/api/admin/stats").then(setS).catch(() => {}); }, []);
  if (!s) return <Spinner />;
  const max = Math.max(1, ...s.revenueByDay.map((d) => d.revenue));
  const kpis: [string, string, string][] = [
    ["Revenue (paid)", formatINR(s.totals.revenue), s.totals.demoRevenue ? `${formatINR(s.totals.demoRevenue)} from demo payments` : "all via payment gateway"],
    ["Orders", String(s.totals.orders), `${s.totals.paidOrders} paid`], ["Parents", String(s.totals.users), `${s.totals.subscribers} newsletter subscribers`],
    ["Saved designs", String(s.totals.designs), `${s.totals.downloads} downloads`], ["Amazon clicks", String(s.totals.amazonClicks), "outbound affiliate clicks"],
    ["AI requests", String(s.totals.aiRequests), `${s.totals.aiBlocked} blocked • ${s.totals.aiFallback} template fallback`],
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{kpis.map(([l, v, sub]) => <div key={l} className="card p-5"><p className="text-sm font-semibold text-ink-mute">{l}</p><p className="font-display text-3xl font-bold">{v}</p><p className="text-xs text-ink-mute">{sub}</p></div>)}</div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="card p-5">
          <p className="mb-4 font-display font-bold">Revenue, last 14 days</p>
          <div className="flex h-48 items-end gap-1.5">
            {s.revenueByDay.map((d) => (
              <div key={d.day} className="group relative flex flex-1 flex-col items-center justify-end" title={`${d.day}: ${formatINR(d.revenue)} • ${d.orders} orders`}>
                <div className="w-full rounded-t-lg bg-lav-300 transition group-hover:bg-pink-400" style={{ height: `${Math.max(2, (d.revenue / max) * 100)}%` }} />
                <span className="mt-1 text-[10px] text-ink-mute">{d.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <p className="mb-3 font-display font-bold">Integrations</p>
          <ul className="space-y-2 text-sm">{Object.entries({ razorpay: "Razorpay payments", google: "Google sign-in", llm: "AI planner (LLM)", images: "AI image generation", amazonTagIN: "Amazon.in Associates tag" }).map(([k, l]) => (
            <li key={k} className="flex items-center justify-between"><span>{l}</span><span className={`chip ${s.config[k] ? "bg-mint-100 text-mint-500" : "bg-sun-100 text-sun-500"}`}>{s.config[k] ? "Connected" : "Not configured"}</span></li>
          ))}</ul>
          <p className="mt-3 text-xs text-ink-mute">Set keys in <code>.env.local</code>. Unconfigured features fall back safely (demo checkout, template library).</p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5"><p className="mb-3 font-display font-bold">Top products</p>{s.topProducts.length ? <ul className="space-y-2 text-sm">{s.topProducts.map((p) => <li key={p.id} className="flex justify-between"><span>{p.title} × {p.qty}</span><strong>{formatINR(p.revenue)}</strong></li>)}</ul> : <p className="text-sm text-ink-mute">No sales yet.</p>}</div>
        <div className="card p-5"><p className="mb-3 font-display font-bold">Downloads by type</p>{s.downloadsByKind.length ? <ul className="space-y-2 text-sm">{s.downloadsByKind.map((d) => <li key={d.kind} className="flex justify-between capitalize"><span>{d.kind}</span><strong>{d.count}</strong></li>)}</ul> : <p className="text-sm text-ink-mute">No downloads yet.</p>}</div>
      </div>
    </div>
  );
}

/* ---------------- Products ---------------- */
const EMPTY_PRODUCT: Partial<Product> = { title: "", slug: "", type: "colouring-book", theme: "animals", ages: ["5-7"], price: 99, fulfilment: "digital", description: "", highlights: [], art: "star", color: "#ECE4FF", active: true, rating: 5, reviewCount: 0, currency: "INR" };

function ProductForm({ initial, onDone }: { initial: Partial<Product>; onDone: () => void }) {
  const toast = useToast();
  const [p, setP] = useState<Partial<Product>>(initial);
  const [busy, setBusy] = useState(false);
  const offer = p.amazon?.[0] ?? { marketplace: "in", asin: "", query: "", label: "" };
  const set = (k: keyof Product, v: unknown) => setP((x) => ({ ...x, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const body = {
      ...p, id: undefined, createdAt: undefined, highlights: (p.highlights ?? []).filter(Boolean),
      amazon: offer.asin || offer.query || offer.url ? [{ marketplace: offer.marketplace, asin: offer.asin || undefined, query: offer.query || undefined, label: offer.label || undefined }] : undefined,
    };
    try {
      if (initial.id) await api(`/api/admin/products?id=${initial.id}`, { method: "PUT", json: body }); else await api("/api/admin/products", { method: "POST", json: body });
      toast(initial.id ? "Product updated" : "Product created"); onDone();
    } catch (err) { toast((err as Error).message, "error"); } finally { setBusy(false); }
  };
  const setOffer = (patch: Record<string, string>) => setP((x) => ({ ...x, amazon: [{ ...offer, ...patch }] }));
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="sm:col-span-2"><span className="label">Title</span><input className="input" required value={p.title} onChange={(e) => { set("title", e.target.value); if (!initial.id) set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} /></label>
      <label><span className="label">Slug</span><input className="input" required pattern="[a-z0-9-]+" value={p.slug} onChange={(e) => set("slug", e.target.value)} /></label>
      <label><span className="label">Type</span><select className="input" value={p.type} onChange={(e) => set("type", e.target.value)}>{Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label><span className="label">Theme</span><select className="input" value={p.theme} onChange={(e) => set("theme", e.target.value)}>{Object.entries(THEMES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select></label>
      <label><span className="label">Fulfilment</span><select className="input" value={p.fulfilment} onChange={(e) => set("fulfilment", e.target.value)}><option value="digital">Digital download</option><option value="both">Download + Amazon</option><option value="physical">Physical (Amazon only)</option></select></label>
      <label><span className="label">Price (₹)</span><input className="input" type="number" min={0} value={p.price} onChange={(e) => set("price", Number(e.target.value))} /></label>
      <label><span className="label">MRP (₹, optional)</span><input className="input" type="number" min={0} value={p.mrp ?? ""} onChange={(e) => set("mrp", e.target.value ? Number(e.target.value) : undefined)} /></label>
      <div className="sm:col-span-2"><span className="label">Ages</span><div className="flex gap-3">{["2-4", "5-7", "8-10", "11-12"].map((a) => <label key={a} className="flex items-center gap-1 text-sm"><input type="checkbox" className="accent-lav-500" checked={p.ages?.includes(a)} onChange={(e) => set("ages", e.target.checked ? [...(p.ages ?? []), a] : (p.ages ?? []).filter((x) => x !== a))} />{a}</label>)}</div></div>
      <label><span className="label">Cover illustration</span><select className="input" value={p.art} onChange={(e) => set("art", e.target.value)}>{ART_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
      <label><span className="label">Card colour</span><input className="input h-11" type="color" value={p.color} onChange={(e) => set("color", e.target.value)} /></label>
      <label className="sm:col-span-2"><span className="label">Description</span><textarea className="input min-h-[80px]" value={p.description} onChange={(e) => set("description", e.target.value)} /></label>
      <label className="sm:col-span-2"><span className="label">Highlights (one per line)</span><textarea className="input" value={(p.highlights ?? []).join("\n")} onChange={(e) => set("highlights", e.target.value.split("\n"))} /></label>
      <fieldset className="grid gap-2 rounded-2xl bg-lav-50 p-3 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-1 text-sm font-bold">Download generator (for digital products)</legend>
        <label><span className="label">Kind</span><select className="input" value={p.generator?.kind ?? ""} onChange={(e) => set("generator", e.target.value ? { ...(p.generator ?? {}), kind: e.target.value, theme: p.theme } : undefined)}><option value="">None</option><option value="colouring">Colouring book</option><option value="worksheet">Worksheets</option><option value="activity">Activity book</option><option value="sticker">Sticker sheet</option></select></label>
        <label><span className="label">Pages</span><input className="input" type="number" min={1} max={40} value={p.generator?.pages ?? ""} onChange={(e) => p.generator && set("generator", { ...p.generator, pages: Number(e.target.value) || undefined })} /></label>
      </fieldset>
      <fieldset className="grid gap-2 rounded-2xl bg-sun-50 p-3 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-1 text-sm font-bold">Amazon offer (optional)</legend>
        <label><span className="label">Marketplace</span><select className="input" value={offer.marketplace} onChange={(e) => setOffer({ marketplace: e.target.value })}>{Object.values(MARKETPLACES).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
        <label><span className="label">ASIN (10 chars)</span><input className="input" pattern="[A-Z0-9]{10}" value={offer.asin ?? ""} onChange={(e) => setOffer({ asin: e.target.value.toUpperCase() })} /></label>
        <label><span className="label">…or search query</span><input className="input" value={offer.query ?? ""} onChange={(e) => setOffer({ query: e.target.value })} /></label>
        <label><span className="label">Button label</span><input className="input" value={offer.label ?? ""} onChange={(e) => setOffer({ label: e.target.value })} /></label>
      </fieldset>
      <div className="flex flex-wrap gap-4 sm:col-span-2">{(["active", "featured", "bestseller", "trending", "isNew", "personalisable"] as const).map((k) => <label key={k} className="flex items-center gap-1.5 text-sm font-semibold capitalize"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={!!p[k]} onChange={(e) => set(k, e.target.checked)} />{k === "isNew" ? "New" : k}</label>)}</div>
      <button className="btn-lav sm:col-span-2" disabled={busy}>{busy ? <Spinner /> : initial.id ? "Save changes" : "Create product"}</button>
    </form>
  );
}

function Products({ filter, label }: { filter?: string[]; label?: string }) {
  const { items, reload } = useResource<Product>("products");
  const toast = useToast();
  const [edit, setEdit] = useState<Partial<Product> | null>(null);
  const list = (items ?? []).filter((p) => !filter || filter.includes(p.type));
  const patch = async (p: Product, body: Partial<Product>) => { try { await api(`/api/admin/products?id=${p.id}`, { method: "PUT", json: body }); reload(); } catch (e) { toast((e as Error).message, "error"); } };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><p className="text-ink-soft">{list.length} {label ?? "products"}</p><button className="btn-primary btn-sm" onClick={() => setEdit({ ...EMPTY_PRODUCT, type: (filter?.[0] as Product["type"]) ?? "colouring-book" })}><Plus className="h-4 w-4" /> New</button></div>
      {items === null ? <Spinner /> : (
        <Table head={["", "Product", "Type", "Price", "Format", "Featured", "Active", ""]}>
          {list.map((p) => (
            <tr key={p.id}>
              <td className="p-3"><span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: p.color }}><Art name={p.art} className="w-7" /></span></td>
              <td className="p-3"><Link href={`/shop/${p.slug}`} className="font-semibold hover:text-pink-500">{p.title}</Link><p className="text-xs text-ink-mute">⭐ {p.rating} ({p.reviewCount})</p></td>
              <td className="p-3">{TYPE_LABELS[p.type]}</td><td className="p-3">{formatINR(p.price)}</td><td className="p-3 capitalize">{p.fulfilment}</td>
              <td className="p-3"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={!!p.featured} onChange={(e) => patch(p, { featured: e.target.checked })} aria-label="Featured" /></td>
              <td className="p-3"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={p.active} onChange={(e) => patch(p, { active: e.target.checked })} aria-label="Active" /></td>
              <td className="p-3"><div className="flex gap-1"><button className="btn-ghost btn-sm px-2" onClick={() => setEdit(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button className="btn-ghost btn-sm px-2" aria-label="Delete" onClick={async () => { if (confirm(`Delete “${p.title}”?`)) { await api(`/api/admin/products?id=${p.id}`, { method: "DELETE" }); toast("Deleted", "info"); reload(); } }}><Trash2 className="h-4 w-4 text-pink-500" /></button></div></td>
            </tr>
          ))}
        </Table>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit product" : "New product"} wide>{edit && <ProductForm initial={edit} onDone={() => { setEdit(null); reload(); }} />}</Modal>
    </div>
  );
}

/* ---------------- Templates ---------------- */
function Templates() {
  const { items, reload } = useResource<StickerTemplate>("templates");
  const toast = useToast();
  const [mine, setMine] = useState<{ id: string; title: string }[]>([]);
  const [pick, setPick] = useState("");
  const [cat, setCat] = useState("Featured");
  useEffect(() => { api<{ designs: { id: string; title: string }[] }>("/api/designs?kind=sticker").then((r) => setMine(r.designs)).catch(() => {}); }, []);
  const publish = async () => {
    try {
      const d = await api<{ design: { title: string; data: { stickers: StickerDesign[] } } }>(`/api/designs/${pick}`);
      for (const s of d.design.data.stickers) await api("/api/admin/templates", { method: "POST", json: { name: s.name || d.design.title, category: cat, data: s, active: true } });
      toast(`Published ${d.design.data.stickers.length} template(s)`); reload();
    } catch (e) { toast((e as Error).message, "error"); }
  };
  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-end gap-3 p-5">
        <label className="flex-1"><span className="label">Publish from one of your saved sticker designs</span><select className="input" value={pick} onChange={(e) => setPick(e.target.value)}><option value="">Choose a design…</option>{mine.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</select></label>
        <label><span className="label">Category</span><input className="input" value={cat} onChange={(e) => setCat(e.target.value)} /></label>
        <button className="btn-lav" disabled={!pick} onClick={publish}>Publish</button>
        <Link href="/studio/stickers" className="btn-ghost">Design a new one</Link>
      </div>
      <p className="font-display font-bold">Custom templates ({items?.length ?? 0})</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {(items ?? []).map((t) => (
          <div key={t.id} className="card p-3 text-center"><StickerThumb design={t.data as StickerDesign} /><p className="mt-1 truncate text-sm font-semibold">{t.name}</p><p className="text-xs text-ink-mute">{t.category}</p>
            <div className="mt-2 flex justify-center gap-2"><label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={t.active} onChange={async (e) => { await api(`/api/admin/templates?id=${t.id}`, { method: "PUT", json: { active: e.target.checked } }); reload(); }} />Live</label>
              <button onClick={async () => { if (confirm("Delete template?")) { await api(`/api/admin/templates?id=${t.id}`, { method: "DELETE" }); reload(); } }} aria-label="Delete"><Trash2 className="h-4 w-4 text-pink-500" /></button></div></div>
        ))}
      </div>
      <p className="font-display font-bold">Built-in templates ({STICKER_TEMPLATES.length})</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-8">{STICKER_TEMPLATES.map((t) => <div key={t.id} className="card p-2 text-center"><StickerThumb templateId={t.id} /><p className="truncate text-xs">{t.name}</p></div>)}</div>
    </div>
  );
}

/* ---------------- Uploads ---------------- */
function Uploads() {
  const { items, reload } = useResource<Up>("uploads");
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-5">
      <label className="card flex cursor-pointer flex-col items-center gap-2 border-2 border-dashed border-lav-200 p-8 text-center hover:border-lav-400">
        {busy ? <Spinner /> : <Upload className="h-8 w-8 text-lav-400" />}<span className="font-semibold">Upload illustration (PNG, JPG, WEBP, SVG • max 4 MB)</span>
        <span className="text-xs text-ink-mute">Only upload original artwork you own or have licensed. Uploaded illustrations appear in the Sticker Studio&apos;s Art tab.</span>
        <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return; setBusy(true);
          const fd = new FormData(); fd.append("file", f); fd.append("name", f.name.replace(/\.\w+$/, "")); fd.append("kind", "illustration");
          try { const r = await fetch("/api/admin/upload", { method: "POST", body: fd }); const j = await r.json(); if (!r.ok) throw new Error(j.error); toast("Uploaded"); reload(); } catch (err) { toast((err as Error).message, "error"); } finally { setBusy(false); e.target.value = ""; }
        }} />
      </label>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {(items ?? []).map((u) => <div key={u.id} className="card p-3"><img src={`/api/uploads/${u.file}`} alt={u.name} className="aspect-square w-full rounded-xl bg-lav-50 object-contain" /><p className="mt-1 truncate text-sm font-semibold">{u.name}</p><p className="text-xs text-ink-mute">{Math.round(u.size / 1024)} KB</p>
          <button className="mt-1 text-xs text-pink-500" onClick={async () => { if (confirm("Delete?")) { await api(`/api/admin/uploads?id=${u.id}`, { method: "DELETE" }); reload(); } }}>Delete</button></div>)}
      </div>
    </div>
  );
}

/* ---------------- Simple CRUD tables ---------------- */
function Categories() {
  const { items, reload } = useResource<Category>("categories");
  const toast = useToast();
  const [n, setN] = useState({ name: "", slug: "", emoji: "✨", color: "#ECE4FF", order: 10 });
  return (
    <div className="space-y-4">
      <form className="card grid gap-2 p-4 sm:grid-cols-6" onSubmit={async (e) => { e.preventDefault(); try { await api("/api/admin/categories", { method: "POST", json: n }); toast("Category added"); reload(); } catch (err) { toast((err as Error).message, "error"); } }}>
        <input className="input sm:col-span-2" placeholder="Name" required value={n.name} onChange={(e) => setN({ ...n, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-") })} />
        <input className="input" placeholder="slug (product type)" required value={n.slug} onChange={(e) => setN({ ...n, slug: e.target.value })} />
        <input className="input" placeholder="Emoji" value={n.emoji} onChange={(e) => setN({ ...n, emoji: e.target.value })} />
        <input className="input" type="number" value={n.order} onChange={(e) => setN({ ...n, order: Number(e.target.value) })} />
        <button className="btn-lav">Add</button>
      </form>
      <Table head={["", "Name", "Slug", "Order", ""]}>
        {(items ?? []).sort((a, b) => a.order - b.order).map((c) => <tr key={c.id}><td className="p-3 text-xl">{c.emoji}</td><td className="p-3"><input className="input py-1" defaultValue={c.name} onBlur={async (e) => { if (e.target.value !== c.name) { await api(`/api/admin/categories?id=${c.id}`, { method: "PUT", json: { name: e.target.value } }); toast("Saved"); } }} /></td><td className="p-3">{c.slug}</td>
          <td className="p-3"><input className="input w-20 py-1" type="number" defaultValue={c.order} onBlur={async (e) => { await api(`/api/admin/categories?id=${c.id}`, { method: "PUT", json: { order: Number(e.target.value) } }); reload(); }} /></td>
          <td className="p-3"><button onClick={async () => { if (confirm("Delete category?")) { await api(`/api/admin/categories?id=${c.id}`, { method: "DELETE" }); reload(); } }} aria-label="Delete"><Trash2 className="h-4 w-4 text-pink-500" /></button></td></tr>)}
      </Table>
    </div>
  );
}

function Orders() {
  const { items, reload } = useResource<Order>("orders");
  const toast = useToast();
  return items === null ? <Spinner /> : items.length === 0 ? <p className="text-ink-soft">No orders yet.</p> : (
    <Table head={["Order", "Customer", "Items", "Total", "Payment", "Status", "Date"]}>
      {items.map((o) => <tr key={o.id}><td className="p-3 font-mono text-xs">{o.id.slice(-8).toUpperCase()}</td><td className="p-3">{o.email}</td><td className="p-3">{o.items.map((i) => `${i.title} ×${i.qty}`).join(", ")}</td><td className="p-3 font-bold">{formatINR(o.total)}</td>
        <td className="p-3"><span className={`chip ${o.payment.provider === "demo" ? "bg-sun-100 text-sun-500" : "bg-mint-100 text-mint-500"}`}>{o.payment.provider}</span></td>
        <td className="p-3"><select className="input py-1" value={o.status} onChange={async (e) => { try { await api(`/api/admin/orders?id=${o.id}`, { method: "PUT", json: { status: e.target.value } }); toast("Status updated"); reload(); } catch (err) { toast((err as Error).message, "error"); } }}>{["pending", "paid", "fulfilled", "cancelled", "refunded"].map((s) => <option key={s}>{s}</option>)}</select></td>
        <td className="p-3 text-ink-mute">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td></tr>)}
    </Table>
  );
}

function Users() {
  const { items, reload } = useResource<PublicUser>("users");
  const toast = useToast();
  const put = async (u: PublicUser, body: object) => { try { await api(`/api/admin/users?id=${u.id}`, { method: "PUT", json: body }); toast("User updated"); reload(); } catch (e) { toast((e as Error).message, "error"); } };
  return items === null ? <Spinner /> : (
    <Table head={["Name", "Email", "Role", "Status", "Joined", "Last login"]}>
      {items.map((u) => <tr key={u.id}><td className="p-3 font-semibold">{u.name}</td><td className="p-3">{u.email}</td>
        <td className="p-3"><select className="input py-1" value={u.role} onChange={(e) => put(u, { role: e.target.value })}><option value="parent">Parent</option><option value="admin">Admin</option></select></td>
        <td className="p-3"><select className="input py-1" value={u.status} onChange={(e) => put(u, { status: e.target.value })}><option value="active">Active</option><option value="suspended">Suspended</option></select></td>
        <td className="p-3 text-ink-mute">{new Date(u.createdAt).toLocaleDateString("en-IN")}</td><td className="p-3 text-ink-mute">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString("en-IN") : "—"}</td></tr>)}
    </Table>
  );
}

function AmazonLinks() {
  const { items, reload } = useResource<AmazonLink>("amazonLinks");
  const toast = useToast();
  const [n, setN] = useState({ label: "", url: "https://www.amazon.in/", marketplace: "in", category: "Printing supplies", active: true });
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-sun-50 p-4 text-sm text-ink-soft">Links must point at the marketplace&apos;s own Amazon domain; the Associates tag from <code>AMAZON_TAG_IN</code> (etc.) is added automatically at click time. Clicks are counted through <code>/api/amazon/go</code>.</div>
      <form className="card grid gap-2 p-4 sm:grid-cols-6" onSubmit={async (e) => { e.preventDefault(); try { await api("/api/admin/amazonLinks", { method: "POST", json: n }); toast("Link added"); setN({ ...n, label: "", url: "https://www.amazon.in/" }); reload(); } catch (err) { toast((err as Error).message, "error"); } }}>
        <input className="input sm:col-span-2" placeholder="Label" required value={n.label} onChange={(e) => setN({ ...n, label: e.target.value })} />
        <input className="input sm:col-span-2" placeholder="https://www.amazon.in/dp/…" type="url" required value={n.url} onChange={(e) => setN({ ...n, url: e.target.value })} />
        <select className="input" value={n.marketplace} onChange={(e) => setN({ ...n, marketplace: e.target.value })}>{Object.values(MARKETPLACES).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
        <button className="btn-lav">Add link</button>
      </form>
      <Table head={["Label", "Marketplace", "Category", "Clicks", "Active", ""]}>
        {(items ?? []).map((l) => <tr key={l.id}><td className="p-3"><a href={l.url} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-pink-500">{l.label} ↗</a></td><td className="p-3">{MARKETPLACES[l.marketplace]?.flag} {MARKETPLACES[l.marketplace]?.label}</td><td className="p-3">{l.category}</td><td className="p-3 font-bold">{l.clicks}</td>
          <td className="p-3"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={l.active} onChange={async (e) => { await api(`/api/admin/amazonLinks?id=${l.id}`, { method: "PUT", json: { active: e.target.checked } }); reload(); }} /></td>
          <td className="p-3"><button onClick={async () => { if (confirm("Delete link?")) { await api(`/api/admin/amazonLinks?id=${l.id}`, { method: "DELETE" }); reload(); } }} aria-label="Delete"><Trash2 className="h-4 w-4 text-pink-500" /></button></td></tr>)}
      </Table>
    </div>
  );
}

function Subscriptions() {
  const { items, reload } = useResource<Subscription>("subscriptions");
  const csv = () => {
    const rows = [["email", "status", "source", "created"], ...(items ?? []).map((s) => [s.email, s.status, s.source, s.createdAt])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" })); a.download = "subscribers.csv"; a.click();
  };
  return (
    <div className="space-y-4">
      <div className="flex justify-between"><p className="text-ink-soft">{items?.filter((s) => s.status === "subscribed").length ?? 0} active subscribers</p><button className="btn-ghost btn-sm" onClick={csv}><Download className="h-4 w-4" /> Export CSV</button></div>
      <Table head={["Email", "Source", "Status", "Since", ""]}>
        {(items ?? []).map((s) => <tr key={s.id}><td className="p-3">{s.email}</td><td className="p-3">{s.source}</td>
          <td className="p-3"><select className="input py-1" value={s.status} onChange={async (e) => { await api(`/api/admin/subscriptions?id=${s.id}`, { method: "PUT", json: { status: e.target.value } }); reload(); }}><option value="subscribed">Subscribed</option><option value="unsubscribed">Unsubscribed</option></select></td>
          <td className="p-3 text-ink-mute">{new Date(s.createdAt).toLocaleDateString("en-IN")}</td>
          <td className="p-3"><button onClick={async () => { if (confirm("Remove this subscriber?")) { await api(`/api/admin/subscriptions?id=${s.id}`, { method: "DELETE" }); reload(); } }} aria-label="Delete"><Trash2 className="h-4 w-4 text-pink-500" /></button></td></tr>)}
      </Table>
    </div>
  );
}

function Content() {
  const [c, setC] = useState<SiteContent | null>(null);
  const toast = useToast();
  useEffect(() => { api<{ content: SiteContent }>("/api/admin/content").then((r) => setC(r.content)).catch(() => {}); }, []);
  if (!c) return <Spinner />;
  return (
    <form className="card space-y-3 p-6" onSubmit={async (e) => { e.preventDefault(); try { await api("/api/admin/content", { method: "PUT", json: c }); toast("Website content updated — refresh the homepage to see it"); } catch (err) { toast((err as Error).message, "error"); } }}>
      <label className="block"><span className="label">Hero headline (use a comma to split the coloured part)</span><input className="input" value={c.heroTitle} onChange={(e) => setC({ ...c, heroTitle: e.target.value })} /></label>
      <label className="block"><span className="label">Hero subtitle</span><input className="input" value={c.heroSubtitle} onChange={(e) => setC({ ...c, heroSubtitle: e.target.value })} /></label>
      <label className="block"><span className="label">Announcement bar (blank to hide)</span><input className="input" value={c.announcement} onChange={(e) => setC({ ...c, announcement: e.target.value })} /></label>
      <p className="label">Testimonials</p>
      {c.testimonials.map((t, i) => (
        <div key={i} className="grid gap-2 rounded-2xl bg-lav-50 p-3 sm:grid-cols-[1fr_1fr_80px_auto]">
          <input className="input" value={t.name} onChange={(e) => setC({ ...c, testimonials: c.testimonials.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} />
          <input className="input" value={t.role} onChange={(e) => setC({ ...c, testimonials: c.testimonials.map((x, k) => (k === i ? { ...x, role: e.target.value } : x)) })} />
          <input className="input" type="number" min={1} max={5} value={t.rating} onChange={(e) => setC({ ...c, testimonials: c.testimonials.map((x, k) => (k === i ? { ...x, rating: Number(e.target.value) } : x)) })} />
          <button type="button" onClick={() => setC({ ...c, testimonials: c.testimonials.filter((_, k) => k !== i) })} aria-label="Remove"><Trash2 className="h-4 w-4 text-pink-500" /></button>
          <textarea className="input sm:col-span-4" value={t.text} onChange={(e) => setC({ ...c, testimonials: c.testimonials.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)) })} />
        </div>
      ))}
      <button type="button" className="btn-ghost btn-sm" onClick={() => setC({ ...c, testimonials: [...c.testimonials, { name: "New parent", role: "City", text: "", rating: 5 }] })}><Plus className="h-4 w-4" /> Add testimonial</button>
      <button className="btn-lav w-full">Save content</button>
    </form>
  );
}

function Reviews() {
  const { items, reload } = useResource<Review>("reviews");
  return <Table head={["Product", "Name", "Rating", "Review", ""]}>{(items ?? []).map((r) => <tr key={r.id}><td className="p-3 font-mono text-xs">{r.productId}</td><td className="p-3">{r.name}</td><td className="p-3">{"★".repeat(r.rating)}</td><td className="max-w-md p-3">{r.text}</td><td className="p-3"><button onClick={async () => { if (confirm("Delete review?")) { await api(`/api/admin/reviews?id=${r.id}`, { method: "DELETE" }); reload(); } }} aria-label="Delete"><Trash2 className="h-4 w-4 text-pink-500" /></button></td></tr>)}</Table>;
}

function AiUsageView() {
  const { items } = useResource<AiUsage>("aiUsage");
  if (!items) return <Spinner />;
  const count = (o: string) => items.filter((i) => i.outcome === o).length;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">{[["Total", items.length], ["AI generated", count("ok")], ["Template fallback", count("fallback")], ["Blocked by safety", count("blocked")]].map(([l, v]) => <div key={l} className="card p-4"><p className="text-sm text-ink-mute">{l}</p><p className="font-display text-2xl font-bold">{v}</p></div>)}</div>
      <p className="text-sm text-ink-soft">Daily limit per parent: <code>AI_DAILY_LIMIT_PER_USER</code> (images get half). Prompts are trimmed to 200 characters for moderation review.</p>
      <Table head={["When", "Kind", "Outcome", "Prompt", "Reason"]}>{items.slice(0, 200).map((a) => <tr key={a.id}><td className="whitespace-nowrap p-3 text-ink-mute">{new Date(a.createdAt).toLocaleString("en-IN")}</td><td className="p-3">{a.kind}</td><td className="p-3"><span className={`chip ${a.outcome === "ok" ? "bg-mint-100 text-mint-500" : a.outcome === "blocked" ? "bg-pink-100 text-pink-500" : "bg-sun-100 text-sun-500"}`}>{a.outcome}</span></td><td className="max-w-sm p-3">{a.prompt}</td><td className="p-3 text-xs text-ink-mute">{a.reason}</td></tr>)}</Table>
    </div>
  );
}

export default function Admin() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  useEffect(() => { if (!loading && (!user || user.role !== "admin")) router.replace("/login?next=/admin"); }, [loading, user, router]);
  if (loading || !user || user.role !== "admin") return <div className="grid min-h-[50vh] place-items-center"><Spinner className="h-10 w-10 text-lav-400" /></div>;
  return (
    <div className="container-x py-8">
      <h1 className="section-title mb-6">Admin dashboard</h1>
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">{TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`shrink-0 rounded-2xl px-4 py-2.5 text-left text-sm font-semibold transition ${tab === k ? "bg-ink text-white" : "hover:bg-lav-50"}`}>{l}</button>)}</nav>
        <section className="min-w-0">
          {tab === "overview" && <Overview />}
          {tab === "products" && <Products />}
          {tab === "colouring" && <Products filter={["colouring-book"]} label="colouring books" />}
          {tab === "worksheets" && <Products filter={["worksheet-pack", "learning-bundle", "flashcards"]} label="worksheet & learning products" />}
          {tab === "activity" && <Products filter={["activity-book", "birthday-pack"]} label="activity books" />}
          {tab === "templates" && <Templates />}
          {tab === "uploads" && <Uploads />}
          {tab === "categories" && <Categories />}
          {tab === "orders" && <Orders />}
          {tab === "users" && <Users />}
          {tab === "amazon" && <AmazonLinks />}
          {tab === "subscriptions" && <Subscriptions />}
          {tab === "content" && <Content />}
          {tab === "reviews" && <Reviews />}
          {tab === "ai" && <AiUsageView />}
        </section>
      </div>
    </div>
  );
}
