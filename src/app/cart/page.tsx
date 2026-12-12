"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, Lock } from "lucide-react";
import { formatINR } from "@/lib/catalog";
import { api, useAuth, useCart, useToast } from "@/components/providers";
import { Art, Empty, Spinner } from "@/components/ui";

type RzResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void } } }

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function CartPage() {
  const cart = useCart(); const { user } = useAuth(); const toast = useToast(); const router = useRouter();
  const [busy, setBusy] = useState(false);

  const done = (orderId: string, demo: boolean) => { cart.clear(); toast(demo ? "Order placed in demo mode — downloads are ready! 🎉" : "Payment successful — downloads are ready! 🎉"); router.push(`/account?tab=orders&success=${orderId}`); };

  const checkout = async () => {
    if (!user) { router.push("/login?next=/cart"); return; }
    setBusy(true);
    try {
      const r = await api<{ order: { id: string }; mode: "free" | "demo" | "razorpay"; razorpay?: { keyId: string; orderId: string; amount: number; currency: string; name: string; email: string } }>("/api/orders", { method: "POST", json: { items: cart.lines.map((l) => ({ productId: l.productId, qty: l.qty })) } });
      if (r.mode !== "razorpay") { done(r.order.id, r.mode === "demo"); return; }
      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("Could not load the payment window. Check your connection and try again.");
      const rz = r.razorpay!;
      new window.Razorpay({
        key: rz.keyId, amount: rz.amount, currency: rz.currency, order_id: rz.orderId, name: "Paper & Play", description: "Printable downloads",
        prefill: { name: rz.name, email: rz.email }, theme: { color: "#9E7FF5" },
        handler: async (resp: RzResponse) => {
          try { await api("/api/payments/razorpay/verify", { method: "POST", json: { orderId: r.order.id, ...resp } }); done(r.order.id, false); }
          catch (e) { toast((e as Error).message, "error"); }
        },
        modal: { ondismiss: () => { setBusy(false); toast("Payment cancelled — your cart is still here", "info"); } },
      }).open();
    } catch (e) { toast((e as Error).message, "error"); setBusy(false); }
  };

  if (!cart.lines.length) return <div className="container-x py-16"><Empty emoji="🛍️" title="Your cart is empty" text="Find colouring books, sticker sheets and worksheet packs in the shop." action={<Link href="/shop" className="btn-primary">Go shopping</Link>} /></div>;
  return (
    <div className="container-x py-8">
      <h1 className="section-title mb-6">Your cart</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {cart.lines.map((l) => (
            <div key={l.productId} className="card flex items-center gap-4 p-4">
              <Link href={`/shop/${l.slug}`} className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl" style={{ background: l.color }}><Art name={l.art} className="w-14" /></Link>
              <div className="flex-1">
                <Link href={`/shop/${l.slug}`} className="font-display font-bold hover:text-pink-500">{l.title}</Link>
                <p className="text-sm text-mint-500">⬇ Instant download</p>
              </div>
              <div className="flex items-center rounded-full ring-2 ring-lav-100">
                <button className="grid h-9 w-9 place-items-center" onClick={() => cart.setQty(l.productId, l.qty - 1)} aria-label="Decrease"><Minus className="h-4 w-4" /></button>
                <span className="w-6 text-center font-bold">{l.qty}</span>
                <button className="grid h-9 w-9 place-items-center" onClick={() => cart.setQty(l.productId, l.qty + 1)} aria-label="Increase"><Plus className="h-4 w-4" /></button>
              </div>
              <p className="w-20 text-right font-display font-bold">{formatINR(l.price * l.qty)}</p>
              <button onClick={() => cart.remove(l.productId)} aria-label={`Remove ${l.title}`}><Trash2 className="h-5 w-5 text-pink-400" /></button>
            </div>
          ))}
          <p className="text-sm text-ink-mute">Quantity buys extra copies under a classroom licence; the download is the same file.</p>
        </div>
        <aside className="card h-fit space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">Order summary</h2>
          <div className="flex justify-between"><span>Subtotal</span><span className="font-bold">{formatINR(cart.total)}</span></div>
          <div className="flex justify-between text-sm text-ink-soft"><span>Delivery</span><span>Instant download — free</span></div>
          <div className="flex justify-between border-t border-lav-100 pt-3 font-display text-2xl font-bold"><span>Total</span><span>{formatINR(cart.total)}</span></div>
          <button className="btn-primary w-full py-3 text-base" onClick={checkout} disabled={busy}>{busy ? <Spinner /> : <Lock className="h-4 w-4" />} {user ? "Checkout securely" : "Sign in to checkout"}</button>
          <p className="text-center text-xs text-ink-mute">Payments by Razorpay (UPI, cards, netbanking). Prices include GST where applicable.</p>
        </aside>
      </div>
    </div>
  );
}
