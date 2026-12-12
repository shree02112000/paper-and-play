import { z } from "zod";
import { db } from "@/lib/db";
import { handle, ok, parse, requireUser, HttpError } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };
async function owned(id: string) {
  const u = await requireUser();
  const d = db.get("designs", id);
  if (!d || d.userId !== u.id) throw new HttpError(404, "Design not found");
  return d;
}
export const GET = handle(async (_r: Request, ctx: Ctx) => ok({ design: await owned((await ctx.params).id) }));
const Patch = z.object({ title: z.string().trim().min(1).max(80).optional(), data: z.unknown().optional(), thumbnail: z.string().max(400_000).optional(), favourite: z.boolean().optional() });
export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const d = await owned((await ctx.params).id);
  const b = await parse(req, Patch);
  const patch = Object.fromEntries(Object.entries(b).filter(([, v]) => v !== undefined));
  return ok({ design: db.update("designs", d.id, { ...patch, updatedAt: new Date().toISOString() }) });
});
export const DELETE = handle(async (_r: Request, ctx: Ctx) => {
  const d = await owned((await ctx.params).id);
  db.remove("designs", d.id);
  return ok({ ok: true });
});
