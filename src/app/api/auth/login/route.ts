import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, publicUser, rateLimit } from "@/lib/auth";
import { handle, ok, parse, HttpError, clientIp } from "@/lib/api";

const Body = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

export const POST = handle(async (req: Request) => {
  const b = await parse(req, Body);
  if (!rateLimit(`login:${clientIp(req)}:${b.email}`, 8, 15 * 60 * 1000)) throw new HttpError(429, "Too many sign-in attempts. Please wait 15 minutes.");
  const user = db.find("users", (u) => u.email === b.email);
  if (!user || !user.passwordHash || !(await bcrypt.compare(b.password, user.passwordHash))) throw new HttpError(401, "Email or password is incorrect");
  if (user.status !== "active") throw new HttpError(403, "This account is suspended. Please contact support.");
  await createSession(user);
  return ok({ user: publicUser(user) });
});
