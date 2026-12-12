import { z } from "zod";
import { db, newId } from "@/lib/db";
import { handle, ok, parse, requireUser, HttpError } from "@/lib/api";

export const dynamic = "force-dynamic";
const Body = z.object({
  kind: z.enum(["sticker", "colouring", "worksheet", "activity"]),
  title: z.string().trim().min(1).max(80),
  data: z.unknown(),
  thumbnail: z.string().max(400_000).optional(),
  favourite: z.boolean().optional(),
});

export const GET = handle(async (req: Request) => {
  const u = await requireUser();
  const kind = new URL(req.url).searchParams.get("kind");
  const list = db.filter("designs", (d) => d.userId === u.id && (!kind || d.kind === kind)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return ok({ designs: list.map(({ data: _d, ...rest }) => rest) });
});

export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const b = await parse(req, Body);
  if (JSON.stringify(b.data ?? null).length > 6_000_000) throw new HttpError(413, "Design is too large. Try smaller uploaded photos.");
  if (db.filter("designs", (d) => d.userId === u.id).length >= 500) throw new HttpError(400, "You have reached the 500 saved designs limit");
  const now = new Date().toISOString();
  const d = db.insert("designs", { id: newId("dsg"), userId: u.id, kind: b.kind, title: b.title, data: b.data, thumbnail: b.thumbnail, favourite: b.favourite, createdAt: now, updatedAt: now });
  return ok({ design: { id: d.id } }, 201);
});
