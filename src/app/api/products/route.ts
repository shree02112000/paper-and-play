import { db } from "@/lib/db";
import { ok } from "@/lib/api";
import { filterProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  return ok({ products: filterProducts(db.all("products"), Object.fromEntries(sp.entries())) });
}
