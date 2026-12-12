export type Role = "parent" | "admin";
export interface User {
  id: string; email: string; name: string; passwordHash?: string; googleId?: string; role: Role;
  status: "active" | "suspended"; wishlist: string[]; newsletter?: boolean; createdAt: string; lastLoginAt?: string;
}
export type PublicUser = Omit<User, "passwordHash" | "googleId">;

export type DesignKind = "sticker" | "colouring" | "worksheet" | "activity";
export interface Design { id: string; userId: string; kind: DesignKind; title: string; data: unknown; thumbnail?: string; favourite?: boolean; createdAt: string; updatedAt: string }
export interface Download { id: string; userId: string; title: string; kind: string; format: string; designId?: string; createdAt: string }

export type ProductType = "sticker-sheet" | "name-stickers" | "colouring-book" | "activity-book" | "worksheet-pack" | "flashcards" | "learning-bundle" | "birthday-pack" | "gift-set";
export type Fulfilment = "digital" | "physical" | "both";
/** Describes how a digital product's printable is generated after purchase. */
export interface GeneratorSpec { kind: "colouring" | "worksheet" | "activity" | "sticker"; theme?: string; pages?: number; worksheets?: string[]; preset?: string; level?: 1 | 2 | 3 }
export interface AmazonOffer { marketplace: string; asin?: string; url?: string; query?: string; label?: string }
export interface Product {
  id: string; slug: string; title: string; type: ProductType; theme: string; ages: string[]; price: number; mrp?: number; currency: "INR";
  fulfilment: Fulfilment; description: string; highlights: string[]; art: string; color: string; rating: number; reviewCount: number;
  featured?: boolean; bestseller?: boolean; trending?: boolean; isNew?: boolean; personalisable?: boolean; active: boolean;
  generator?: GeneratorSpec; amazon?: AmazonOffer[]; pages?: number; createdAt: string;
}
export interface Review { id: string; productId: string; userId?: string; name: string; rating: number; text: string; createdAt: string }
export interface OrderItem { productId: string; title: string; qty: number; price: number; fulfilment: Fulfilment }
export interface Order {
  id: string; userId: string; email: string; items: OrderItem[]; subtotal: number; total: number; currency: "INR";
  status: "pending" | "paid" | "fulfilled" | "cancelled" | "refunded"; payment: { provider: "razorpay" | "demo"; ref?: string; orderRef?: string };
  createdAt: string;
}
export interface StickerTemplate { id: string; name: string; category: string; data: unknown; active: boolean; createdAt: string }
export interface Category { id: string; name: string; slug: string; emoji: string; color: string; order: number }
export interface Subscription { id: string; email: string; source: string; createdAt: string; status: "subscribed" | "unsubscribed" }
export interface AiUsage { id: string; userId?: string; prompt: string; kind: "plan" | "image"; outcome: "ok" | "blocked" | "fallback" | "error"; reason?: string; createdAt: string }
export interface AmazonLink { id: string; label: string; marketplace: string; url: string; category: string; active: boolean; clicks: number; createdAt: string }
export interface ClickEvent { id: string; linkId?: string; productId?: string; marketplace: string; userId?: string; createdAt: string }
export interface Upload { id: string; name: string; file: string; mime: string; size: number; kind: "illustration" | "template"; createdAt: string }
export interface SiteContent {
  heroTitle: string; heroSubtitle: string; announcement: string; testimonials: { name: string; role: string; text: string; rating: number }[];
}
