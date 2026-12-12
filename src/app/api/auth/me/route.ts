import { z } from "zod";
import { currentUser, publicUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { handle, ok, parse, requireUser } from "@/lib/api";

export const dynamic = "force-dynamic";
export async function GET() {
  const u = await currentUser();
  return ok({ user: u ? publicUser(u) : null, googleEnabled: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) });
}
const Patch = z.object({ name: z.string().trim().min(2).max(60).optional(), newsletter: z.boolean().optional() });
export const PATCH = handle(async (req: Request) => {
  const u = await requireUser();
  const b = await parse(req, Patch);
  const updated = db.update("users", u.id, b)!;
  return ok({ user: publicUser(updated) });
});
export const DELETE = handle(async () => {
  // Parent-initiated account deletion: remove the account and everything created under it.
  const u = await requireUser();
  for (const c of ["designs", "downloads"] as const) db.filter(c, (x) => x.userId === u.id).forEach((x) => db.remove(c, x.id));
  db.remove("users", u.id);
  const { destroySession } = await import("@/lib/auth");
  await destroySession();
  return ok({ ok: true });
});
