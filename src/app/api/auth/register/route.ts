import bcrypt from "bcryptjs";
import { z } from "zod";
import { db, newId } from "@/lib/db";
import { createSession, publicUser, rateLimit } from "@/lib/auth";
import { handle, ok, parse, HttpError, clientIp } from "@/lib/api";

const Body = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(60),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  parentConsent: z.literal(true, { errorMap: () => ({ message: "Please confirm you are a parent, guardian or educator aged 18+" }) }),
  newsletter: z.boolean().optional(),
});

export const POST = handle(async (req: Request) => {
  if (!rateLimit(`reg:${clientIp(req)}`, 10, 60 * 60 * 1000)) throw new HttpError(429, "Too many attempts. Please try later.");
  const b = await parse(req, Body);
  if (db.find("users", (u) => u.email === b.email)) throw new HttpError(409, "An account with this email already exists");
  const user = db.insert("users", {
    id: newId("usr"), email: b.email, name: b.name, role: "parent", status: "active", wishlist: [], newsletter: !!b.newsletter,
    passwordHash: await bcrypt.hash(b.password, 10), createdAt: new Date().toISOString(),
  });
  if (b.newsletter && !db.find("subscriptions", (s) => s.email === b.email)) db.insert("subscriptions", { id: newId("sub"), email: b.email, source: "register", status: "subscribed", createdAt: new Date().toISOString() });
  await createSession(user);
  return ok({ user: publicUser(user) }, 201);
});
