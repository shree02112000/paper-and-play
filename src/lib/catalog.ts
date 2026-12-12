import type { Product } from "./types";

export const TYPE_LABELS: Record<string, string> = {
  "sticker-sheet": "Sticker Sheets", "name-stickers": "Name Stickers", "colouring-book": "Colouring Books", "activity-book": "Activity Books", "worksheet-pack": "Worksheets",
  flashcards: "Flashcards", "learning-bundle": "Learning Bundles", "birthday-pack": "Birthday Packs", "gift-set": "Gift Sets",
};
export const formatINR = (n: number) => (n === 0 ? "Free" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n));
export const canBuyHere = (p: Pick<Product, "fulfilment">) => p.fulfilment !== "physical";
export const hasAmazon = (p: Pick<Product, "amazon">) => !!p.amazon?.length;

export function filterProducts(all: Product[], q: Record<string, string | undefined>) {
  let list = all.filter((p) => p.active);
  if (q.q) { const s = q.q.toLowerCase(); list = list.filter((p) => [p.title, p.description, p.theme, TYPE_LABELS[p.type]].join(" ").toLowerCase().includes(s)); }
  if (q.type) list = list.filter((p) => q.type!.split(",").includes(p.type));
  if (q.theme) list = list.filter((p) => p.theme === q.theme);
  if (q.age) list = list.filter((p) => p.ages.includes(q.age!));
  if (q.format === "digital") list = list.filter((p) => p.fulfilment !== "physical");
  if (q.format === "physical") list = list.filter((p) => p.fulfilment !== "digital");
  if (q.maxPrice) list = list.filter((p) => p.price <= Number(q.maxPrice));
  const sort = q.sort ?? "popular";
  list = [...list].sort((a, b) => sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "newest" ? b.createdAt.localeCompare(a.createdAt) : sort === "rating" ? b.rating - a.rating : (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0) || b.reviewCount - a.reviewCount);
  return list;
}
