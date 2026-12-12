import { db } from "@/lib/db";
import { ok, fail } from "@/lib/api";
export async function GET(_r: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const p = db.find("products", (x) => x.slug === slug && x.active);
  if (!p) return fail(404, "Product not found");
  return ok({ product: p, reviews: db.filter("reviews", (r) => r.productId === p.id) });
}
