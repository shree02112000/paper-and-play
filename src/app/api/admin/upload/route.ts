import fs from "node:fs";
import path from "node:path";
import { db, newId, UPLOAD_DIR } from "@/lib/db";
import { handle, ok, requireAdmin, HttpError } from "@/lib/api";

const TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg" };
export const POST = handle(async (req: Request) => {
  await requireAdmin();
  const form = await req.formData();
  const file = form.get("file");
  const kind = form.get("kind") === "template" ? "template" : "illustration";
  if (!(file instanceof File)) throw new HttpError(400, "No file uploaded");
  const ext = TYPES[file.type];
  if (!ext) throw new HttpError(415, "Upload PNG, JPG, WEBP or SVG");
  if (file.size > 4 * 1024 * 1024) throw new HttpError(413, "Max file size is 4 MB");
  const buf = Buffer.from(await file.arrayBuffer());
  if (ext === "svg" && /<script|on\w+=|javascript:/i.test(buf.toString("utf8"))) throw new HttpError(422, "SVG contains scripts, which aren't allowed");
  const id = newId("upl");
  const name = `${id}.${ext}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, name), buf);
  const rec = db.insert("uploads", { id, name: String(form.get("name") || file.name).slice(0, 80), file: name, mime: file.type, size: file.size, kind, createdAt: new Date().toISOString() });
  return ok({ item: rec, url: `/api/uploads/${name}` }, 201);
});
