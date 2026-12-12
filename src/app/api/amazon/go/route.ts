import { NextResponse } from "next/server";
import { db, newId } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { isAmazonUrl, productUrl, searchUrl, withTag, DEFAULT_MARKETPLACE } from "@/lib/amazon";

/** Outbound redirect: resolves an Amazon offer, adds the Associates tag, logs the click. */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const u = await currentUser();
  let target: string | null = null, marketplace = DEFAULT_MARKETPLACE, linkId: string | undefined, productId: string | undefined;
  if (sp.get("link")) {
    const l = db.get("amazonLinks", sp.get("link")!);
    if (l?.active) { marketplace = l.marketplace; linkId = l.id; target = isAmazonUrl(l.url, l.marketplace) ? withTag(l.url, l.marketplace) : null; db.update("amazonLinks", l.id, { clicks: l.clicks + 1 }); }
  } else if (sp.get("product")) {
    const p = db.get("products", sp.get("product")!);
    const o = p?.amazon?.[Number(sp.get("i") || 0)];
    if (p && o) {
      productId = p.id; marketplace = o.marketplace;
      target = o.asin ? productUrl(o.asin, o.marketplace) : o.url && isAmazonUrl(o.url, o.marketplace) ? withTag(o.url, o.marketplace) : o.query ? searchUrl(o.query, o.marketplace) : null;
    }
  } else if (sp.get("q")) {
    target = searchUrl(sp.get("q")!.slice(0, 100), sp.get("m") || DEFAULT_MARKETPLACE);
  }
  if (!target) return NextResponse.redirect(new URL("/shop?amazon=unavailable", req.url));
  db.insert("clicks", { id: newId("clk"), linkId, productId, marketplace, userId: u?.id, createdAt: new Date().toISOString() });
  return NextResponse.redirect(target, 302);
}
