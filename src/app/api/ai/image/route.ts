import { z } from "zod";
import { db, newId } from "@/lib/db";
import { rateLimit } from "@/lib/auth";
import { moderate, generateImage } from "@/lib/ai";
import { handle, ok, parse, requireUser, HttpError } from "@/lib/api";

export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const { prompt } = await parse(req, z.object({ prompt: z.string().trim().min(3).max(300) }));
  if (!rateLimit(`img:${u.id}`, Math.ceil(Number(process.env.AI_DAILY_LIMIT_PER_USER || 20) / 2), 24 * 60 * 60 * 1000)) throw new HttpError(429, "Daily image limit reached");
  const log = (outcome: "ok" | "blocked" | "fallback" | "error", reason?: string) => db.insert("aiUsage", { id: newId("ai"), userId: u.id, prompt: prompt.slice(0, 200), kind: "image", outcome, reason, createdAt: new Date().toISOString() });
  const m = moderate(prompt);
  if (!m.ok) { log("blocked", m.reason); return ok({ blocked: true, reason: m.reason, suggestion: m.suggestion }); }
  if (!process.env.IMAGE_API_KEY) { log("fallback", "no_image_key"); return ok({ fallback: true, message: "AI illustrations aren't switched on yet, so here are matching designs from our template library." }); }
  try {
    const img = await generateImage(prompt);
    if (!img) { log("error", "empty"); return ok({ fallback: true, message: "The illustrator came back empty-handed. Try our templates!" }); }
    log("ok");
    return ok({ image: img.dataUrl });
  } catch (e) {
    log("error", String(e).slice(0, 120));
    return ok({ fallback: true, message: "AI illustration is busy right now — here are templates instead." });
  }
});
