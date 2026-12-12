import { z } from "zod";
import { db, newId } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { handle, ok, parse, requireUser } from "@/lib/api";

export const dynamic = "force-dynamic";
const Body = z.object({ title: z.string().max(120), kind: z.string().max(30), format: z.string().max(10), designId: z.string().max(60).optional() });
export const POST = handle(async (req: Request) => {
  const b = await parse(req, Body);
  const u = await currentUser();
  // anonymous downloads are counted for analytics but not stored against anyone
  db.insert("downloads", { id: newId("dl"), userId: u?.id ?? "anonymous", ...b, createdAt: new Date().toISOString() });
  return ok({ ok: true }, 201);
});
export const GET = handle(async () => {
  const u = await requireUser();
  return ok({ downloads: db.filter("downloads", (d) => d.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 200) });
});
