import { z, type ZodTypeAny } from "zod";
import fs from "node:fs";
import path from "node:path";
import { db, newId, UPLOAD_DIR, type Collection } from "@/lib/db";
import { publicUser } from "@/lib/auth";
import { handle, ok, parse, requireAdmin, HttpError } from "@/lib/api";
import type { User } from "@/lib/types";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string }> };

const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/, "use lowercase letters, numbers and dashes").max(80);
const Offer = z.object({ marketplace: z.string().max(5), asin: z.string().regex(/^[A-Z0-9]{10}$/).optional().or(z.literal("")), url: z.string().url().optional().or(z.literal("")), query: z.string().max(100).optional(), label: z.string().max(80).optional() });
const ProductSchema = z.object({
  slug, title: z.string().trim().min(2).max(100), type: z.enum(["sticker-sheet", "name-stickers", "colouring-book", "activity-book", "worksheet-pack", "flashcards", "learning-bundle", "birthday-pack", "gift-set"]),
  theme: z.string().max(30), ages: z.array(z.enum(["2-4", "5-7", "8-10", "11-12"])).min(1), price: z.number().min(0).max(100000), mrp: z.number().min(0).optional(), currency: z.literal("INR").default("INR"),
  fulfilment: z.enum(["digital", "physical", "both"]), description: z.string().max(2000), highlights: z.array(z.string().max(100)).max(8).default([]), art: z.string().max(30), color: z.string().max(9),
  rating: z.number().min(0).max(5).default(5), reviewCount: z.number().int().min(0).default(0), featured: z.boolean().optional(), bestseller: z.boolean().optional(), trending: z.boolean().optional(),
  isNew: z.boolean().optional(), personalisable: z.boolean().optional(), active: z.boolean().default(true), pages: z.number().int().optional(),
  generator: z.object({ kind: z.enum(["colouring", "worksheet", "activity", "sticker"]), theme: z.string().optional(), pages: z.number().int().optional(), worksheets: z.array(z.string()).optional(), preset: z.string().optional(), level: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional() }).optional(),
  amazon: z.array(Offer).max(5).optional(),
});

const RES: Record<string, { col: Collection; create?: ZodTypeAny; update?: ZodTypeAny; canDelete?: boolean; map?: (x: never) => unknown }> = {
  products: { col: "products", create: ProductSchema, update: ProductSchema.partial(), canDelete: true },
  templates: { col: "templates", create: z.object({ name: z.string().min(2).max(60), category: z.string().max(40), data: z.unknown(), active: z.boolean().default(true) }), update: z.object({ name: z.string().max(60).optional(), category: z.string().max(40).optional(), active: z.boolean().optional(), data: z.unknown().optional() }), canDelete: true },
  categories: { col: "categories", create: z.object({ name: z.string().min(2).max(40), slug, emoji: z.string().max(4), color: z.string().max(9), order: z.number().int() }), update: z.object({ name: z.string().max(40).optional(), emoji: z.string().max(4).optional(), color: z.string().max(9).optional(), order: z.number().int().optional() }), canDelete: true },
  amazonLinks: { col: "amazonLinks", create: z.object({ label: z.string().min(2).max(100), marketplace: z.string().max(5), url: z.string().url(), category: z.string().max(40), active: z.boolean().default(true) }), update: z.object({ label: z.string().max(100).optional(), url: z.string().url().optional(), category: z.string().max(40).optional(), active: z.boolean().optional(), marketplace: z.string().max(5).optional() }), canDelete: true },
  orders: { col: "orders", update: z.object({ status: z.enum(["pending", "paid", "fulfilled", "cancelled", "refunded"]) }) },
  users: { col: "users", update: z.object({ role: z.enum(["parent", "admin"]).optional(), status: z.enum(["active", "suspended"]).optional(), name: z.string().max(60).optional() }), map: ((u: User) => publicUser(u)) as never },
  subscriptions: { col: "subscriptions", update: z.object({ status: z.enum(["subscribed", "unsubscribed"]) }), canDelete: true },
  reviews: { col: "reviews", canDelete: true },
  aiUsage: { col: "aiUsage" },
  uploads: { col: "uploads", canDelete: true },
  clicks: { col: "clicks" },
};

function res(name: string) {
  const r = RES[name];
  if (!r) throw new HttpError(404, "Unknown resource");
  return r;
}

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const name = (await ctx.params).resource;
  if (name === "content") return ok({ content: db.content() });
  const r = res(name);
  let items = [...db.all(r.col)] as { createdAt?: string }[];
  items.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  if (r.map) items = items.map(r.map as (x: unknown) => { createdAt?: string });
  return ok({ items });
});

export const POST = handle(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const r = res((await ctx.params).resource);
  if (!r.create) throw new HttpError(405, "Cannot create this resource");
  const body = await parse(req, r.create) as Record<string, unknown>;
  if (r.col === "products" && db.find("products", (p) => p.slug === body.slug)) throw new HttpError(409, "Slug already in use");
  const extra = r.col === "amazonLinks" ? { clicks: 0 } : {};
  const item = db.insert(r.col, { id: newId(r.col.slice(0, 3)), ...body, ...extra, createdAt: new Date().toISOString() } as never);
  return ok({ item }, 201);
});

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const admin = await requireAdmin();
  const name = (await ctx.params).resource;
  const id = new URL(req.url).searchParams.get("id");
  if (name === "content") {
    const b = await parse(req, z.object({ heroTitle: z.string().max(80).optional(), heroSubtitle: z.string().max(120).optional(), announcement: z.string().max(200).optional(), testimonials: z.array(z.object({ name: z.string().max(60), role: z.string().max(60), text: z.string().max(400), rating: z.number().min(1).max(5) })).max(12).optional() }));
    return ok({ content: db.setContent(b) });
  }
  const r = res(name);
  if (!r.update || !id) throw new HttpError(400, "Missing id or not editable");
  const body = await parse(req, r.update) as Record<string, unknown>;
  if (r.col === "users" && id === admin.id && (body.role === "parent" || body.status === "suspended")) throw new HttpError(400, "You can't demote or suspend yourself");
  const item = db.update(r.col, id, body as never);
  if (!item) throw new HttpError(404, "Not found");
  return ok({ item: r.map ? (r.map as (x: unknown) => unknown)(item) : item });
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const r = res((await ctx.params).resource);
  const id = new URL(req.url).searchParams.get("id");
  if (!r.canDelete || !id) throw new HttpError(400, "Cannot delete");
  if (r.col === "uploads") { const u = db.get("uploads", id); if (u) await fs.promises.rm(path.join(UPLOAD_DIR, u.file), { force: true }); }
  if (!db.remove(r.col, id)) throw new HttpError(404, "Not found");
  return ok({ ok: true });
});
