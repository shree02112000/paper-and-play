"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, User, Menu, X, Sparkles, LayoutDashboard } from "lucide-react";
import { Logo } from "./ui";
import { useAuth, useCart } from "./providers";

const NAV = [
  { href: "/studio/stickers", label: "Sticker Studio", emoji: "🌈" },
  { href: "/studio/colouring", label: "Colouring Books", emoji: "🖍️" },
  { href: "/studio/worksheets", label: "Worksheets", emoji: "📝" },
  { href: "/studio/activity-books", label: "Activity Books", emoji: "🧩" },
  { href: "/shop", label: "Shop", emoji: "🛍️" },
];

export function Header() {
  const path = usePathname();
  const { user } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener("scroll", f); return () => window.removeEventListener("scroll", f); }, []);
  return (
    <header className={`sticky top-0 z-50 transition-all ${scrolled ? "bg-white/85 shadow-soft backdrop-blur-lg" : "bg-transparent"}`}>
      <div className="container-x flex h-[72px] items-center gap-4">
        <Link href="/" aria-label="Paper & Play home"><Logo /></Link>
        <nav className="ml-6 hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-semibold transition ${path.startsWith(n.href) ? "bg-lav-100 text-lav-700" : "text-ink-soft hover:bg-lav-50 hover:text-ink"}`}>{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/ai" className="btn btn-sm hidden bg-ink text-white shadow-pop hover:-translate-y-0.5 sm:inline-flex"><Sparkles className="h-4 w-4" /> AI Magic</Link>
          {user?.role === "admin" && <Link href="/admin" className="grid h-10 w-10 place-items-center rounded-full bg-white ring-2 ring-lav-100 hover:ring-lav-300" aria-label="Admin dashboard"><LayoutDashboard className="h-5 w-5" /></Link>}
          <Link href={user ? "/account" : "/login"} className="grid h-10 w-10 place-items-center rounded-full bg-white ring-2 ring-lav-100 hover:ring-lav-300" aria-label={user ? "My account" : "Sign in"}>
            {user ? <span className="font-display font-bold text-lav-500">{user.name[0]?.toUpperCase()}</span> : <User className="h-5 w-5" />}
          </Link>
          <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-full bg-white ring-2 ring-lav-100 hover:ring-lav-300" aria-label={`Cart, ${count} items`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-ink">{count}</motion.span>}
          </Link>
          <button className="grid h-10 w-10 place-items-center rounded-full bg-white ring-2 ring-lav-100 xl:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-lav-100 bg-white xl:hidden">
            <div className="container-x grid gap-1 py-3">
              {[...NAV, { href: "/ai", label: "AI Magic", emoji: "✨" }, { href: "/print-and-buy", label: "Print & Buy", emoji: "📦" }].map((n) => (
                <Link key={n.href} href={n.href} className="flex items-center gap-3 rounded-2xl px-4 py-3 font-semibold hover:bg-lav-50"><span className="text-xl">{n.emoji}</span>{n.label}</Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
