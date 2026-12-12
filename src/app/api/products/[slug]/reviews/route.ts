import { z } from "zod";
import { db, newId } from "@/lib/db";
import { moderate } from "@/lib/ai";
import { handle, ok, parse, requireUser, HttpError } from "@/lib/api";

const Body = z.object({ rating: z.number().int().min(1).max(5), text: z.string().trim().min(5, "Please write a few words").max(600) });
export const POST = handle(async (req: Request, ctx: { params: Promise<{ slug: string }> }) => {
  const u = await requireUser();
  const { slug } = await ctx.params;
  const p = db.find("products", (x) => x.slug === slug);
  if (!p) throw new HttpError(404, "Product not found");
  const b = await parse(req, Body);
  const m = moderate(b.text);
  if (!m.ok && !m.reason?.includes("copyrighted")) throw new HttpError(422, "Please keep reviews family-friendly.");
  if (db.find("reviews", (r) => r.productId === p.id && r.userId === u.id)) throw new HttpError(409, "You've already reviewed this product");
  const r = db.insert("reviews", { id: newId("rev"), productId: p.id, userId: u.id, name: u.name.split(" ")[0] + (u.name.split(" ")[1] ? ` ${u.name.split(" ")[1][0]}.` : ""), rating: b.rating, text: b.text, createdAt: new Date().toISOString() });
  const all = db.filter("reviews", (x) => x.productId === p.id);
  db.update("products", p.id, { reviewCount: p.reviewCount + 1, rating: Math.round(((p.rating * p.reviewCount + b.rating) / (p.reviewCount + 1)) * 10) / 10 });
  return ok({ review: r, count: all.length }, 201);
});
