import fs from "node:fs";
import path from "node:path";
import { db, UPLOAD_DIR } from "@/lib/db";

export async function GET(_r: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const rec = db.find("uploads", (u) => u.file === name);
  if (!rec || !/^[a-z0-9_]+\.(png|jpg|jpeg|svg|webp)$/i.test(name)) return new Response("Not found", { status: 404 });
  const buf = await fs.promises.readFile(path.join(UPLOAD_DIR, name));
  return new Response(buf, { headers: { "content-type": rec.mime, "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" } });
}
