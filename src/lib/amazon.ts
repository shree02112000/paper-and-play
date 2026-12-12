/**
 * Amazon outbound-shopping module.
 *
 * What this does: builds Amazon product/search URLs with an Associates tracking tag per
 * marketplace and records click-throughs. Marketplaces are a registry so new ones are one entry.
 *
 * What this deliberately does NOT do: upload a customer's PDF to Amazon or order a custom print.
 * Amazon has no public API for printing arbitrary customer files. Amazon KDP is a self-publishing
 * platform: a publisher uploads a finished book manuscript + cover, it goes through review and is
 * listed as a print-on-demand book. That suits our *ready-made* colouring/activity books (published
 * once by the business), not per-customer personalised files.
 *
 * Product data: Amazon's Product Advertising API (PA-API 5.0) can return live titles/prices/images for
 * ASINs, but it requires an approved Associates account with qualifying sales, and Amazon has been
 * migrating PA-API users to its newer Creators API, so check current Associates Central docs before
 * wiring it in. `fetchLiveOffer` is the adapter seam for that; until then admins enter ASINs/links manually.
 */
export interface Marketplace { id: string; label: string; domain: string; currency: string; tagEnv: string; flag: string }

export const MARKETPLACES: Record<string, Marketplace> = {
  in: { id: "in", label: "Amazon India", domain: "www.amazon.in", currency: "INR", tagEnv: "AMAZON_TAG_IN", flag: "🇮🇳" },
  us: { id: "us", label: "Amazon US", domain: "www.amazon.com", currency: "USD", tagEnv: "AMAZON_TAG_US", flag: "🇺🇸" },
  uk: { id: "uk", label: "Amazon UK", domain: "www.amazon.co.uk", currency: "GBP", tagEnv: "AMAZON_TAG_UK", flag: "🇬🇧" },
};
export const DEFAULT_MARKETPLACE = "in";

export function associateTag(marketplace: string): string | undefined {
  const m = MARKETPLACES[marketplace];
  const tag = m ? process.env[m.tagEnv] : undefined;
  return tag && tag.trim() ? tag.trim() : undefined;
}

/** Only allow outbound redirects to the marketplace's own Amazon domain. */
export function isAmazonUrl(url: string, marketplace?: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    const allowed = marketplace ? [MARKETPLACES[marketplace]?.domain] : Object.values(MARKETPLACES).map((m) => m.domain);
    return allowed.some((d) => d && (u.hostname === d || u.hostname === d.replace(/^www\./, "")));
  } catch { return false; }
}

export function withTag(url: string, marketplace: string) {
  const u = new URL(url);
  const tag = associateTag(marketplace);
  if (tag) u.searchParams.set("tag", tag);
  return u.toString();
}

export function productUrl(asin: string, marketplace = DEFAULT_MARKETPLACE) {
  const m = MARKETPLACES[marketplace] ?? MARKETPLACES[DEFAULT_MARKETPLACE];
  return withTag(`https://${m.domain}/dp/${encodeURIComponent(asin)}`, m.id);
}

export function searchUrl(query: string, marketplace = DEFAULT_MARKETPLACE) {
  const m = MARKETPLACES[marketplace] ?? MARKETPLACES[DEFAULT_MARKETPLACE];
  return withTag(`https://${m.domain}/s?k=${encodeURIComponent(query)}`, m.id);
}

/** Adapter seam for PA-API / Creators API. Returns null until credentials + integration are configured. */
export async function fetchLiveOffer(_asin: string, _marketplace: string): Promise<null | { title: string; price?: string; image?: string }> {
  return null;
}
