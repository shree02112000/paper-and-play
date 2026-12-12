import { z } from "zod";
import { db, newId } from "@/lib/db";
import { rateLimit } from "@/lib/auth";
import { handle, ok, parse, HttpError, clientIp } from "@/lib/api";

export const POST = handle(async (req: Request) => {
  if (!rateLimit(`nl:${clientIp(req)}`, 5, 60 * 60 * 1000)) throw new HttpError(429, "Too many requests");
  const { email } = await parse(req, z.object({ email: z.string().trim().toLowerCase().email("Please enter a valid email") }));
  const existing = db.find("subscriptions", (s) => s.email === email);
  if (existing) { if (existing.status !== "subscribed") db.update("subscriptions", existing.id, { status: "subscribed" }); return ok({ ok: true, already: true }); }
  db.insert("subscriptions", { id: newId("sub"), email, source: "footer", status: "subscribed", createdAt: new Date().toISOString() });
  return ok({ ok: true }, 201);
});
