import { z } from "zod";
import { db, newId } from "@/lib/db";
import { currentUser, rateLimit } from "@/lib/auth";
import { moderate, rulePlan, llmPlan } from "@/lib/ai";
import { handle, ok, parse, HttpError, clientIp } from "@/lib/api";

export const POST = handle(async (req: Request) => {
  const { prompt } = await parse(req, z.object({ prompt: z.string().trim().min(3, "Tell us a little more").max(500) }));
  const u = await currentUser();
  const limit = Number(process.env.AI_DAILY_LIMIT_PER_USER || 20);
  const key = u ? `ai:${u.id}` : `ai:${clientIp(req)}`;
  if (!rateLimit(key, u ? limit : Math.min(limit, 8), 24 * 60 * 60 * 1000)) throw new HttpError(429, "You've reached today's AI limit. Templates are always available!");
  const log = (outcome: "ok" | "blocked" | "fallback" | "error", reason?: string) =>
    db.insert("aiUsage", { id: newId("ai"), userId: u?.id, prompt: prompt.slice(0, 200), kind: "plan", outcome, reason, createdAt: new Date().toISOString() });
  const m = moderate(prompt);
  if (!m.ok) { log("blocked", m.reason); return ok({ blocked: true, reason: m.reason, suggestion: m.suggestion }); }
  const llm = await llmPlan(prompt);
  const plan = llm ?? rulePlan(prompt);
  log(llm ? "ok" : "fallback", llm ? undefined : process.env.ANTHROPIC_API_KEY ? "llm_failed" : "no_llm_key");
  return ok({ plan, source: llm ? "ai" : "smart-templates" });
});
