"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicUser, Product } from "@/lib/types";

/* ---------- toasts ---------- */
type Toast = { id: number; kind: "success" | "error" | "info"; text: string };
const ToastCtx = createContext<(text: string, kind?: Toast["kind"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

/* ---------- auth ---------- */
interface AuthState { user: PublicUser | null; loading: boolean; googleEnabled: boolean; refresh: () => Promise<void>; logout: () => Promise<void>; setUser: (u: PublicUser | null) => void }
const AuthCtx = createContext<AuthState>({ user: null, loading: true, googleEnabled: false, refresh: async () => {}, logout: async () => {}, setUser: () => {} });
export const useAuth = () => useContext(AuthCtx);

/* ---------- cart ---------- */
export interface CartLine { productId: string; slug: string; title: string; price: number; art: string; color: string; qty: number }
interface CartState { lines: CartLine[]; count: number; total: number; add: (p: Product, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void }
const CartCtx = createContext<CartState>({ lines: [], count: 0, total: 0, add: () => {}, setQty: () => {}, remove: () => {}, clear: () => {} });
export const useCart = () => useContext(CartCtx);

/* ---------- wishlist ---------- */
interface WishState { ids: string[]; toggle: (productId: string) => Promise<void> }
const WishCtx = createContext<WishState>({ ids: [], toggle: async () => {} });
export const useWishlist = () => useContext(WishCtx);

export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(url, { ...init, headers: { ...(init?.json !== undefined ? { "content-type": "application/json" } : {}), ...init?.headers }, body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  return data as T;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toast = useCallback((text: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleEnabled, setGoogle] = useState(false);
  const refresh = useCallback(async () => {
    try { const r = await api<{ user: PublicUser | null; googleEnabled: boolean }>("/api/auth/me", { cache: "no-store" }); setUser(r.user); setGoogle(r.googleEnabled); }
    catch { setUser(null); } finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const logout = useCallback(async () => { await api("/api/auth/logout", { method: "POST" }); setUser(null); toast("You're signed out. See you soon! 👋", "info"); }, [toast]);

  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem("kcw_cart") || "[]")); } catch { /* ignore */ } }, []);
  useEffect(() => { localStorage.setItem("kcw_cart", JSON.stringify(lines)); }, [lines]);
  const cart = useMemo<CartState>(() => ({
    lines, count: lines.reduce((s, l) => s + l.qty, 0), total: lines.reduce((s, l) => s + l.qty * l.price, 0),
    add: (p, qty = 1) => setLines((ls) => { const ex = ls.find((l) => l.productId === p.id); return ex ? ls.map((l) => l.productId === p.id ? { ...l, qty: Math.min(20, l.qty + qty) } : l) : [...ls, { productId: p.id, slug: p.slug, title: p.title, price: p.price, art: p.art, color: p.color, qty }]; }),
    setQty: (id, qty) => setLines((ls) => ls.map((l) => (l.productId === id ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l))),
    remove: (id) => setLines((ls) => ls.filter((l) => l.productId !== id)),
    clear: () => setLines([]),
  }), [lines]);

  const ids = user?.wishlist ?? [];
  const wish = useMemo<WishState>(() => ({
    ids,
    toggle: async (productId) => {
      if (!user) { toast("Sign in to save favourites to your wishlist 💖", "info"); return; }
      try { const r = await api<{ ids: string[]; added: boolean }>("/api/wishlist", { method: "POST", json: { productId } }); setUser({ ...user, wishlist: r.ids }); toast(r.added ? "Added to your wishlist 💖" : "Removed from wishlist", r.added ? "success" : "info"); }
      catch (e) { toast((e as Error).message, "error"); }
    },
  }), [ids, user, toast]);

  return (
    <ToastCtx.Provider value={toast}>
      <AuthCtx.Provider value={{ user, loading, googleEnabled, refresh, logout, setUser }}>
        <CartCtx.Provider value={cart}>
          <WishCtx.Provider value={wish}>
            {children}
            <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 no-print" aria-live="polite">
              <AnimatePresence>
                {toasts.map((t) => (
                  <motion.div key={t.id} initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }}
                    className={`max-w-sm rounded-3xl px-5 py-3 font-semibold shadow-soft ring-2 ${t.kind === "success" ? "bg-mint-50 text-mint-500 ring-mint-200" : t.kind === "error" ? "bg-pink-50 text-pink-500 ring-pink-200" : "bg-sky-50 text-sky-500 ring-sky-200"}`}>
                    {t.kind === "success" ? "✅ " : t.kind === "error" ? "⚠️ " : "💡 "}{t.text}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </WishCtx.Provider>
        </CartCtx.Provider>
      </AuthCtx.Provider>
    </ToastCtx.Provider>
  );
}
