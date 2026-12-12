"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Trash2, Pencil, Download, LogOut } from "lucide-react";
import { api, useAuth, useToast } from "@/components/providers";
import { Empty, Spinner, Art } from "@/components/ui";
import { ProductCard } from "@/components/product-card";
import { formatINR } from "@/lib/catalog";
import { productPages } from "@/lib/product-pages";
import { downloadPdf, logDownload } from "@/lib/pdf";
import type { Design, Download as DL, Order, Product } from "@/lib/types";

const TABS = [["designs", "🎨 Saved designs"], ["colouring", "🖍️ Colouring books"], ["worksheets", "📝 Worksheets"], ["orders", "🧾 Purchases"], ["downloads", "⬇ Downloads"], ["wishlist", "💖 Wishlist"], ["profile", "👤 Profile"]] as const;
const EDIT: Record<string, string> = { sticker: "/studio/stickers", colouring: "/studio/colouring", worksheet: "/studio/worksheets", activity: "/studio/activity-books" };
type DesignLite = Omit<Design, "data">;

function DesignGrid({ items, onDelete }: { items: DesignLite[]; onDelete: (id: string) => void }) {
  if (!items.length) return <Empty emoji="🎨" title="Nothing saved yet" text="Designs you save in the studios appear here, ready to edit and print again." action={<Link href="/studio/stickers" className="btn-primary">Start creating</Link>} />;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((d) => (
        <div key={d.id} className="card overflow-hidden">
          <Link href={`${EDIT[d.kind]}?design=${d.id}`} className="grid aspect-square place-items-center bg-lav-50 p-4">
            {d.thumbnail ? <img src={d.thumbnail} alt="" className="max-h-full" /> : <Art name={{ sticker: "star", colouring: "dino", worksheet: "owl", activity: "rocket" }[d.kind]} className="w-1/2" />}
          </Link>
          <div className="p-3">
            <p className="truncate font-display font-bold">{d.title}</p>
            <p className="text-xs capitalize text-ink-mute">{d.kind} • {new Date(d.updatedAt).toLocaleDateString("en-IN")}</p>
            <div className="mt-2 flex gap-2">
              <Link href={`${EDIT[d.kind]}?design=${d.id}`} className="btn-ghost btn-sm flex-1"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
              <button className="btn-ghost btn-sm" onClick={() => onDelete(d.id)} aria-label={`Delete ${d.title}`}><Trash2 className="h-3.5 w-3.5 text-pink-500" /></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AccountView() {
  const { user, loading, logout, setUser } = useAuth();
  const toast = useToast(); const router = useRouter(); const sp = useSearchParams();
  const [tab, setTab] = useState<string>(sp.get("tab") ?? "designs");
  const [designs, setDesigns] = useState<DesignLite[] | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [downloads, setDownloads] = useState<DL[] | null>(null);
  const [wish, setWish] = useState<Product[] | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [dlBusy, setDlBusy] = useState<string | null>(null);
  const [name, setName] = useState("");

  useEffect(() => { if (!loading && !user) router.replace("/login?next=/account"); }, [loading, user, router]);
  useEffect(() => {
    if (!user) return;
    setName(user.name);
    api<{ designs: DesignLite[] }>("/api/designs").then((r) => setDesigns(r.designs)).catch(() => setDesigns([]));
    api<{ orders: Order[] }>("/api/orders").then((r) => setOrders(r.orders)).catch(() => setOrders([]));
    api<{ downloads: DL[] }>("/api/downloads").then((r) => setDownloads(r.downloads)).catch(() => setDownloads([]));
    api<{ products: Product[] }>("/api/products").then((r) => setProducts(r.products)).catch(() => {});
  }, [user]);
  useEffect(() => { if (user && tab === "wishlist") api<{ products: Product[] }>("/api/wishlist").then((r) => setWish(r.products)).catch(() => setWish([])); }, [user, tab, user?.wishlist?.length]);
  useEffect(() => { if (sp.get("success")) toast("Thank you! Your downloads are ready below ⬇", "success"); }, [sp, toast]);

  if (loading || !user) return <div className="grid min-h-[50vh] place-items-center"><Spinner className="h-10 w-10 text-lav-400" /></div>;

  const del = async (id: string) => {
    if (!confirm("Delete this design? This can't be undone.")) return;
    try { await api(`/api/designs/${id}`, { method: "DELETE" }); setDesigns((d) => d?.filter((x) => x.id !== id) ?? null); toast("Design deleted", "info"); } catch (e) { toast((e as Error).message, "error"); }
  };
  const downloadProduct = async (productId: string, title: string) => {
    const p = products.find((x) => x.id === productId);
    if (!p?.generator) { toast("This product is designed in the studio — open it from the shop page.", "info"); return; }
    setDlBusy(productId);
    try { await downloadPdf(productPages(p.generator, p.title), { size: "a4", dpi: 300, filename: `${p.slug}.pdf` }); logDownload({ title, kind: "purchase", format: "pdf" }); toast("Download ready 🎉"); }
    catch (e) { toast((e as Error).message, "error"); } finally { setDlBusy(null); }
  };
  const list = (designs ?? []);

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-brand font-display text-3xl font-bold text-white">{user.name[0]?.toUpperCase()}</span>
          <div><h1 className="font-display text-3xl font-bold">Hi, {user.name.split(" ")[0]}! 👋</h1><p className="text-ink-soft">{user.email} • Parent account</p></div>
        </div>
        <button className="btn-ghost" onClick={async () => { await logout(); router.push("/"); }}><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">{TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`pill-tab shrink-0 ${tab === k ? "pill-on" : "pill-off"}`}>{l}</button>)}</div>

      {tab === "designs" && (designs ? <DesignGrid items={list} onDelete={del} /> : <Spinner />)}
      {tab === "colouring" && (designs ? <DesignGrid items={list.filter((d) => d.kind === "colouring")} onDelete={del} /> : <Spinner />)}
      {tab === "worksheets" && (designs ? <DesignGrid items={list.filter((d) => d.kind === "worksheet")} onDelete={del} /> : <Spinner />)}
      {tab === "orders" && (orders === null ? <Spinner /> : orders.length === 0 ? <Empty emoji="🧾" title="No purchases yet" text="Printables you buy appear here with download buttons." action={<Link href="/shop" className="btn-primary">Visit the shop</Link>} /> : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className={`card p-5 ${sp.get("success") === o.id ? "ring-4 ring-mint-200" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><p className="font-display font-bold">Order #{o.id.slice(-8).toUpperCase()}</p><p className="text-sm text-ink-mute">{new Date(o.createdAt).toLocaleString("en-IN")}</p></div>
                <div className="flex items-center gap-2">
                  {o.payment.provider === "demo" && <span className="chip bg-sun-100 text-sun-500">Demo payment</span>}
                  <span className={`chip ${o.status === "paid" || o.status === "fulfilled" ? "bg-mint-100 text-mint-500" : "bg-lav-100 text-lav-500"}`}>{o.status}</span>
                  <span className="font-display text-lg font-bold">{formatINR(o.total)}</span>
                </div>
              </div>
              <ul className="mt-3 divide-y divide-lav-100">
                {o.items.map((it) => (
                  <li key={it.productId} className="flex items-center justify-between py-2">
                    <span>{it.title} × {it.qty}</span>
                    {(o.status === "paid" || o.status === "fulfilled") && <button className="btn-mint btn-sm" disabled={dlBusy === it.productId} onClick={() => downloadProduct(it.productId, it.title)}>{dlBusy === it.productId ? <Spinner className="h-4 w-4" /> : <Download className="h-4 w-4" />} PDF</button>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
      {tab === "downloads" && (downloads === null ? <Spinner /> : downloads.length === 0 ? <Empty emoji="⬇" title="No downloads yet" text="Every PDF, PNG and print you make is listed here." /> : (
        <div className="card overflow-hidden"><table className="w-full text-left text-sm"><thead className="bg-lav-50 text-ink-soft"><tr><th className="p-3">What</th><th className="p-3">Type</th><th className="p-3">Format</th><th className="p-3">When</th></tr></thead>
          <tbody>{downloads.map((d) => <tr key={d.id} className="border-t border-lav-100"><td className="p-3 font-semibold">{d.title}</td><td className="p-3 capitalize">{d.kind}</td><td className="p-3 uppercase">{d.format}</td><td className="p-3 text-ink-mute">{new Date(d.createdAt).toLocaleString("en-IN")}</td></tr>)}</tbody></table></div>
      ))}
      {tab === "wishlist" && (wish === null ? <Spinner /> : wish.length === 0 ? <Empty emoji="💖" title="Your wishlist is empty" text="Tap the heart on any product to save it here." action={<Link href="/shop" className="btn-primary">Browse products</Link>} /> : <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{wish.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>)}
      {tab === "profile" && (
        <div className="grid gap-5 md:grid-cols-2">
          <form className="card space-y-3 p-6" onSubmit={async (e) => { e.preventDefault(); try { const r = await api<{ user: typeof user }>("/api/auth/me", { method: "PATCH", json: { name } }); setUser(r.user); toast("Profile updated"); } catch (err) { toast((err as Error).message, "error"); } }}>
            <h2 className="font-display text-xl font-bold">Profile</h2>
            <label className="block"><span className="label">Name</span><input className="input" value={name} minLength={2} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-lav-500" checked={!!user.newsletter} onChange={async (e) => { const r = await api<{ user: typeof user }>("/api/auth/me", { method: "PATCH", json: { newsletter: e.target.checked } }); setUser(r.user); }} /> Email me free printables</label>
            <button className="btn-lav">Save</button>
          </form>
          <div className="card space-y-3 p-6">
            <h2 className="font-display text-xl font-bold">Privacy</h2>
            <p className="text-sm text-ink-soft">We store your name, email, saved designs and purchase history — nothing else. Children never have their own profile.</p>
            <button className="btn-ghost text-pink-500" onClick={async () => {
              if (!confirm("Delete your account and all saved designs permanently? This cannot be undone.")) return;
              try { await api("/api/auth/me", { method: "DELETE" }); setUser(null); toast("Your account has been deleted", "info"); router.push("/"); } catch (e) { toast((e as Error).message, "error"); }
            }}><Trash2 className="h-4 w-4" /> Delete my account</button>
          </div>
        </div>
      )}
    </div>
  );
}
