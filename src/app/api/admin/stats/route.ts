import { db } from "@/lib/db";
import { handle, ok, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";
export const GET = handle(async () => {
  await requireAdmin();
  const orders = db.all("orders"), paid = orders.filter((o) => o.status === "paid" || o.status === "fulfilled");
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 86400000); return d.toISOString().slice(0, 10); });
  const revenueByDay = days.map((d) => ({ day: d, revenue: paid.filter((o) => o.createdAt.startsWith(d)).reduce((s, o) => s + o.total, 0), orders: paid.filter((o) => o.createdAt.startsWith(d)).length }));
  const productSales = new Map<string, { title: string; qty: number; revenue: number }>();
  paid.forEach((o) => o.items.forEach((it) => { const e = productSales.get(it.productId) ?? { title: it.title, qty: 0, revenue: 0 }; e.qty += it.qty; e.revenue += it.qty * it.price; productSales.set(it.productId, e); }));
  const ai = db.all("aiUsage");
  return ok({
    totals: {
      revenue: paid.reduce((s, o) => s + o.total, 0), demoRevenue: paid.filter((o) => o.payment.provider === "demo").reduce((s, o) => s + o.total, 0),
      orders: orders.length, paidOrders: paid.length, users: db.all("users").length, designs: db.all("designs").length, downloads: db.all("downloads").length,
      subscribers: db.filter("subscriptions", (s) => s.status === "subscribed").length, amazonClicks: db.all("clicks").length, products: db.all("products").length,
      aiRequests: ai.length, aiBlocked: ai.filter((a) => a.outcome === "blocked").length, aiFallback: ai.filter((a) => a.outcome === "fallback").length,
    },
    revenueByDay,
    topProducts: [...productSales.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    downloadsByKind: Object.entries(db.all("downloads").reduce<Record<string, number>>((m, d) => { m[d.kind] = (m[d.kind] ?? 0) + 1; return m; }, {})).map(([kind, count]) => ({ kind, count })),
    config: { razorpay: !!process.env.RAZORPAY_KEY_ID, google: !!process.env.GOOGLE_CLIENT_ID, llm: !!process.env.ANTHROPIC_API_KEY, images: !!process.env.IMAGE_API_KEY, amazonTagIN: !!process.env.AMAZON_TAG_IN },
  });
});
