import { db } from "@/lib/db";
import { ok } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  return ok({ content: db.content(), templates: db.filter("templates", (t) => t.active), uploads: db.filter("uploads", (u) => u.kind === "illustration").map((u) => ({ id: u.id, name: u.name, url: `/api/uploads/${u.file}` })), amazonLinks: db.filter("amazonLinks", (l) => l.active).map(({ id, label, category, marketplace }) => ({ id, label, category, marketplace })) });
}
