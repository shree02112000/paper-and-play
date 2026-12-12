import { z } from "zod";
import { db, newId } from "@/lib/db";
import { canBuyHere } from "@/lib/catalog";
import { handle, ok, parse, requireUser, HttpError } from "@/lib/api";
import type { OrderItem } from "@/lib/types";

export const dynamic = "force-dynamic";
const Body = z.object({ items: z.array(z.object({ productId: z.string().max(40), qty: z.number().int().min(1).max(20) })).min(1).max(50) });

export const GET = handle(async () => {
  const u = await requireUser();
  return ok({ orders: db.filter("orders", (o) => o.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
});

export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const b = await parse(req, Body);
  // Prices are always recomputed server-side from the catalogue; client totals are never trusted.
  const items: OrderItem[] = b.items.map((it) => {
    const p = db.get("products", it.productId);
    if (!p || !p.active) throw new HttpError(400, "One of the items is no longer available");
    if (!canBuyHere(p)) throw new HttpError(400, `${p.title} is sold on Amazon, not through our checkout`);
    return { productId: p.id, title: p.title, qty: it.qty, price: p.price, fulfilment: p.fulfilment };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const keyId = process.env.RAZORPAY_KEY_ID, secret = process.env.RAZORPAY_KEY_SECRET;
  const order = db.insert("orders", {
    id: newId("ord"), userId: u.id, email: u.email, items, subtotal, total: subtotal, currency: "INR",
    status: subtotal === 0 ? "paid" : "pending", payment: { provider: keyId && secret && subtotal > 0 ? "razorpay" : "demo" }, createdAt: new Date().toISOString(),
  });
  if (subtotal === 0) return ok({ order, mode: "free" }, 201);
  if (keyId && secret) {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Basic " + Buffer.from(`${keyId}:${secret}`).toString("base64") },
      body: JSON.stringify({ amount: subtotal * 100, currency: "INR", receipt: order.id, notes: { orderId: order.id } }),
    });
    const rz = await res.json();
    if (!res.ok) { db.update("orders", order.id, { status: "cancelled" }); throw new HttpError(502, "Payment gateway unavailable. Please try again."); }
    db.update("orders", order.id, { payment: { provider: "razorpay", orderRef: rz.id } });
    return ok({ order, mode: "razorpay", razorpay: { keyId, orderId: rz.id, amount: subtotal * 100, currency: "INR", name: u.name, email: u.email } }, 201);
  }
  // No gateway configured: demo mode. Clearly labelled in the UI and admin; no money moves.
  const paid = db.update("orders", order.id, { status: "paid", payment: { provider: "demo", ref: "DEMO-" + order.id.slice(-6).toUpperCase() } });
  return ok({ order: paid, mode: "demo" }, 201);
});
