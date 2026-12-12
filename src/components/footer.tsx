"use client";
import Link from "next/link";
import { useState } from "react";
import { Logo, Spinner } from "./ui";
import { api, useToast } from "./providers";

export function NewsletterForm({ big = false }: { big?: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  return (
    <form className={`flex w-full gap-2 ${big ? "max-w-lg flex-col sm:flex-row" : "max-w-sm"}`} onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      try { const r = await api<{ already?: boolean }>("/api/newsletter", { method: "POST", json: { email } }); toast(r.already ? "You're already on the list — thank you! 💌" : "Yay! Check your inbox for free printables 💌"); setEmail(""); }
      catch (err) { toast((err as Error).message, "error"); } finally { setBusy(false); }
    }}>
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Parent's email address" className="input" aria-label="Email address" />
      <button className="btn-primary shrink-0" disabled={busy}>{busy ? <Spinner /> : "Subscribe"}</button>
    </form>
  );
}

export function Footer() {
  const cols = [
    { t: "Create", l: [["/studio/stickers", "Sticker Studio"], ["/studio/colouring", "Colouring Book Studio"], ["/studio/worksheets", "Worksheet Creator"], ["/studio/activity-books", "Activity Books"], ["/ai", "AI Magic"]] },
    { t: "Shop", l: [["/shop", "All products"], ["/shop?type=colouring-book", "Colouring books"], ["/shop?type=sticker-sheet", "Sticker sheets"], ["/shop?type=worksheet-pack", "Worksheets"], ["/print-and-buy", "Print & Buy on Amazon"]] },
    { t: "Parents", l: [["/account", "My account"], ["/privacy", "Privacy & child safety"], ["/print-and-buy#faq", "Printing help"], ["/login", "Sign in"]] },
  ];
  return (
    <footer className="relative mt-24 bg-pink-50 no-print">
      <svg className="absolute -top-10 left-0 h-12 w-full text-pink-50" preserveAspectRatio="none" viewBox="0 0 1200 60"><path d="M0 60 Q150 0 300 30 T600 30 T900 30 T1200 20 V60 Z" fill="currentColor" /></svg>
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-ink-soft">Original printables made with love for little hands. Parent-managed, ad-free and kind to young minds.</p>
          <NewsletterForm />
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <h4 className="mb-3 font-display text-lg font-bold">{c.t}</h4>
            <ul className="space-y-2">{c.l.map(([h, l]) => <li key={h}><Link href={h} className="text-ink-soft hover:text-pink-500">{l}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-lav-100">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-sm text-ink-mute sm:flex-row">
          <p>© {new Date().getFullYear()} Paper & Play. All illustrations are original.</p>
          <p>As an Amazon Associate we may earn from qualifying purchases.</p>
        </div>
      </div>
    </footer>
  );
}
