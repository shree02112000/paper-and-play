import { z } from "zod";
import { db } from "@/lib/db";
import { handle, ok, parse, requireUser } from "@/lib/api";

export const dynamic = "force-dynamic";
export const GET = handle(async () => {
  const u = await requireUser();
  return ok({ ids: u.wishlist, products: db.filter("products", (p) => u.wishlist.includes(p.id)) });
});
export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const { productId } = await parse(req, z.object({ productId: z.string().max(40) }));
  const has = u.wishlist.includes(productId);
  const wishlist = has ? u.wishlist.filter((x) => x !== productId) : [...u.wishlist, productId].slice(-200);
  db.update("users", u.id, { wishlist });
  return ok({ ids: wishlist, added: !has });
});
