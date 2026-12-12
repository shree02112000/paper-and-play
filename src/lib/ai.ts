import "server-only";
import { z } from "zod";
import { THEMES } from "./art";
import { WORKSHEETS } from "./worksheets";
import { BOOK_PRESETS } from "./activity";

/* ---------------- moderation ---------------- */
const UNSAFE = ["kill", "blood", "gun", "weapon", "knife", "gore", "horror", "scary", "zombie", "violent", "sexy", "nude", "naked", "drug", "alcohol", "beer", "cigarette", "vape", "gambling", "hate", "bomb", "suicide", "self-harm", "dead body", "terror"];
const BRANDS = ["disney", "frozen", "elsa", "mickey", "minnie", "pixar", "marvel", "spiderman", "spider-man", "batman", "superman", "avengers", "pokemon", "pikachu", "peppa", "paw patrol", "bluey", "barbie", "hello kitty", "sonic", "mario", "minecraft", "roblox", "cocomelon", "doraemon", "chhota bheem", "shin chan", "harry potter", "star wars", "lego", "transformers", "my little pony", "sesame", "dora"];

export interface ModerationResult { ok: boolean; reason?: string; suggestion?: string }
export function moderate(text: string): ModerationResult {
  const t = ` ${text.toLowerCase()} `;
  const bad = UNSAFE.find((w) => new RegExp(`\\b${w.replace(/[-]/g, "[- ]?")}\\b`).test(t));
  if (bad) return { ok: false, reason: "That idea isn't suitable for a kids' platform.", suggestion: "Try something cheerful, like friendly animals, space adventures or a rainbow party!" };
  const brand = BRANDS.find((b) => new RegExp(`\\b${b}\\b`).test(t));
  if (brand) return { ok: false, reason: `We can't create artwork of “${brand}” — it's a copyrighted or trademarked character.`, suggestion: "We can make an original character in a similar spirit instead, e.g. “an ice princess with a snowflake crown” or “a brave web-slinging bug hero”." };
  if (text.length > 500) return { ok: false, reason: "Please keep the request under 500 characters." };
  return { ok: true };
}

/* ---------------- plan schema ---------------- */
export const PlanSchema = z.object({
  product: z.enum(["stickers", "colouring", "worksheets", "activity"]),
  theme: z.string(),
  age: z.enum(["2-4", "5-7", "8-10", "11-12"]),
  pages: z.number().int().min(1).max(40),
  title: z.string().max(60),
  childName: z.string().max(30).optional().default(""),
  worksheetTypes: z.array(z.string()).optional().default([]),
  activityPreset: z.string().optional().default(""),
  ideas: z.array(z.string().max(140)).max(8).default([]),
  summary: z.string().max(300).default(""),
});
export type Plan = z.infer<typeof PlanSchema>;

const THEME_WORDS: Record<string, string[]> = {
  dinosaurs: ["dino", "dinosaur", "t-rex", "trex", "jurassic"], unicorns: ["unicorn", "rainbow", "magic", "sparkle"], princesses: ["princess", "castle", "crown", "royal", "queen", "fairy"],
  vehicles: ["car", "truck", "vehicle", "train", "bus", "tractor"], space: ["space", "rocket", "planet", "astronaut", "moon", "star", "galaxy"], underwater: ["ocean", "sea", "underwater", "fish", "whale", "mermaid"],
  nature: ["nature", "flower", "garden", "tree", "butterfly", "bug", "insect", "bee"], festivals: ["birthday", "party", "diwali", "festival", "christmas", "eid", "holiday", "celebration"],
  alphabet: ["alphabet", "abc", "letter", "phonics"], numbers: ["number", "counting", "123", "maths", "math"], animals: ["animal", "cat", "dog", "puppy", "bunny", "bear", "zoo", "farm", "jungle", "owl"],
};
const WS_WORDS: Record<string, string[]> = {
  "alphabet-tracing": ["alphabet", "letter", "abc", "tracing"], "number-tracing": ["number tracing", "trace numbers"], addition: ["addition", "add", "sums", "plus"], subtraction: ["subtraction", "subtract", "minus", "take away"],
  multiplication: ["multiplication", "times table", "multiply"], counting: ["count"], matching: ["match"], "word-search": ["word search", "wordsearch"], crossword: ["crossword"],
  "shapes-colours": ["shape", "colour", "color"], handwriting: ["handwriting", "writing", "cursive"], vocabulary: ["vocabulary", "words", "spelling"], science: ["science", "plant", "living"],
  logic: ["logic", "pattern", "reasoning"], maze: ["maze"], "spot-difference": ["spot the difference", "difference"], "connect-dots": ["dot to dot", "dot-to-dot", "connect the dots"],
};

export function rulePlan(prompt: string): Plan {
  const t = prompt.toLowerCase();
  const product: Plan["product"] = /sticker|label/.test(t) ? "stickers" : /colou?ring/.test(t) ? "colouring" : /activity|puzzle book|maze book|brain game|scavenger/.test(t) ? "activity" : /worksheet|tracing|practice|addition|subtraction|multiplication|kindergarten|homework/.test(t) ? "worksheets" : "colouring";
  const theme = Object.entries(THEME_WORDS).find(([, ws]) => ws.some((w) => t.includes(w)))?.[0] ?? "animals";
  const ageNum = Number(t.match(/(\d{1,2})[- ]?(?:year|yr)/)?.[1] ?? NaN);
  const age: Plan["age"] = /toddler|preschool|nursery/.test(t) ? "2-4" : /kindergarten|kg|ukg|lkg/.test(t) ? "5-7" : isNaN(ageNum) ? "5-7" : ageNum <= 4 ? "2-4" : ageNum <= 7 ? "5-7" : ageNum <= 10 ? "8-10" : "11-12";
  const pages = Math.min(40, Math.max(1, Number(t.match(/(\d{1,2})[- ]?page/)?.[1] ?? (product === "worksheets" ? 5 : product === "stickers" ? 1 : 10))));
  const name = prompt.match(/\b(?:for|named|called)\s+([A-Z][a-z]{1,20})\b/)?.[1] ?? "";
  const worksheetTypes = product !== "worksheets" ? [] : Object.entries(WS_WORDS).filter(([, ws]) => ws.some((w) => t.includes(w))).map(([k]) => k);
  const activityPreset = BOOK_PRESETS.find((b) => t.includes(b.id) || t.includes(b.label.toLowerCase()))?.id ?? (product === "activity" ? "learning" : "");
  const th = THEMES[theme];
  const label = { stickers: "Sticker Sheet", colouring: "Colouring Book", worksheets: "Worksheets", activity: "Activity Book" }[product];
  const title = `${name ? `${name}'s ` : ""}${th.label} ${label}`.slice(0, 60);
  const ideas = product === "stickers"
    ? th.art.slice(0, 4).map((a) => `A smiling ${a} sticker with a pastel ${["pink", "lavender", "mint", "sky blue"][th.art.indexOf(a) % 4]} background${name ? ` and the name “${name}”` : ""}`)
    : product === "colouring" ? th.art.slice(0, 4).map((a) => `Full-page ${a} colouring scene with bold, simple outlines for ages ${age}`)
    : product === "worksheets" ? (worksheetTypes.length ? worksheetTypes : ["alphabet-tracing", "counting"]).map((w) => `${WORKSHEETS.find((x) => x.id === w)?.label ?? w} sheet, level matched to ages ${age}`)
    : ["A gentle maze", "A themed word search", "Spot the difference", "Drawing challenge"].map((x) => `${x} with a ${th.label.toLowerCase()} twist`);
  return PlanSchema.parse({ product, theme, age, pages, title, childName: name, worksheetTypes: worksheetTypes.length ? worksheetTypes : product === "worksheets" ? ["alphabet-tracing", "counting"] : [], activityPreset, ideas, summary: `A ${pages}-page ${th.label.toLowerCase()} ${label.toLowerCase()} for ages ${age}.` });
}

/* ---------------- LLM planner (Claude) ---------------- */
export async function llmPlan(prompt: string): Promise<Plan | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const system = `You plan printable products for a children's creative platform (ages 2-12). Reply with ONLY a JSON object, no prose.
Fields: product ("stickers"|"colouring"|"worksheets"|"activity"), theme (one of: ${Object.keys(THEMES).join(", ")}), age ("2-4"|"5-7"|"8-10"|"11-12"),
pages (1-40), title (max 60 chars), childName (first name only if the user gave one, else ""), worksheetTypes (subset of: ${WORKSHEETS.map((w) => w.id).join(", ")}),
activityPreset (one of: ${BOOK_PRESETS.map((b) => b.id).join(", ")} or ""), ideas (3-6 short, original, age-appropriate concept descriptions; never name copyrighted or branded characters), summary (one sentence).
Keep everything gentle, inclusive and educational.`;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5", max_tokens: 800, system, messages: [{ role: "user", content: prompt }] }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) { console.warn("[ai] planner HTTP", res.status); return null; }
    const json = await res.json();
    const text: string = json.content?.find((b: { type: string }) => b.type === "text")?.text ?? "";
    const obj = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const plan = PlanSchema.parse(obj);
    if (!THEMES[plan.theme]) plan.theme = "animals";
    plan.worksheetTypes = plan.worksheetTypes.filter((w) => WORKSHEETS.some((x) => x.id === w));
    // second safety pass on model output
    if (!moderate([plan.title, ...plan.ideas, plan.summary].join(" ")).ok) return null;
    return plan;
  } catch (e) {
    console.warn("[ai] planner failed, falling back", e);
    return null;
  }
}

/* ---------------- image generation ---------------- */
export async function generateImage(prompt: string): Promise<{ dataUrl: string } | null> {
  const key = process.env.IMAGE_API_KEY;
  if (!key) return null;
  const safePrompt = `Original cute children's sticker illustration, flat pastel colours, thick rounded outlines, white background, friendly and wholesome, no text, no logos, no copyrighted or branded characters. Subject: ${prompt}`;
  const res = await fetch(process.env.IMAGE_API_URL || "https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: process.env.IMAGE_MODEL || "gpt-image-1", prompt: safePrompt, size: "1024x1024", n: 1 }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`Image API ${res.status}`);
  const json = await res.json();
  const b64 = json.data?.[0]?.b64_json;
  const url = json.data?.[0]?.url;
  if (b64) return { dataUrl: `data:image/png;base64,${b64}` };
  if (url) {
    const img = await fetch(url);
    const buf = Buffer.from(await img.arrayBuffer());
    return { dataUrl: `data:image/png;base64,${buf.toString("base64")}` };
  }
  return null;
}
