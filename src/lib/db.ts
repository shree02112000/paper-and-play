import "server-only";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type {
  User, Design, Download, Product, Review, Order, StickerTemplate, Category, Subscription, AiUsage, AmazonLink, ClickEvent, Upload, SiteContent,
} from "./types";
import { SEED_PRODUCTS, SEED_CATEGORIES, SEED_REVIEWS, SEED_CONTENT, SEED_AMAZON_LINKS, SEED_TEMPLATES } from "./seed";

/**
 * Persistence layer. Uses a single JSON document on disk (data/db.json) so the app runs with
 * zero infrastructure. All access goes through the small repository API below, which is the only
 * thing to replace when moving to MongoDB (each collection maps 1:1 to a Mongo collection).
 */
export interface Schema {
  users: User[]; designs: Design[]; downloads: Download[]; products: Product[]; reviews: Review[]; orders: Order[];
  templates: StickerTemplate[]; categories: Category[]; subscriptions: Subscription[]; aiUsage: AiUsage[];
  amazonLinks: AmazonLink[]; clicks: ClickEvent[]; uploads: Upload[]; content: SiteContent;
}
export type Collection = Exclude<keyof Schema, "content">;
type Item<C extends Collection> = Schema[C][number];

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "db.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const g = globalThis as unknown as { __kcwDb?: Schema; __kcwWrite?: Promise<void> };

function seed(): Schema {
  const products = SEED_PRODUCTS;
  return {
    users: [], designs: [], downloads: [], products, reviews: SEED_REVIEWS(products), orders: [], templates: SEED_TEMPLATES,
    categories: SEED_CATEGORIES, subscriptions: [], aiUsage: [], amazonLinks: SEED_AMAZON_LINKS, clicks: [], uploads: [], content: SEED_CONTENT,
  };
}

function load(): Schema {
  if (g.__kcwDb) return g.__kcwDb;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  let data: Schema;
  if (fs.existsSync(FILE)) {
    data = { ...seed(), ...JSON.parse(fs.readFileSync(FILE, "utf8")) };
  } else {
    data = seed();
  }
  ensureAdmin(data);
  g.__kcwDb = data;
  persist();
  return data;
}

function ensureAdmin(data: Schema) {
  if (data.users.some((u) => u.role === "admin")) return;
  const email = (process.env.ADMIN_EMAIL || "admin@paperandplay.test").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "ChangeMe!2026";
  data.users.push({
    id: newId("usr"), email, name: "Site Admin", role: "admin", status: "active", wishlist: [],
    passwordHash: bcrypt.hashSync(password, 10), createdAt: new Date().toISOString(),
  });
}

/** Serialised, atomic writes (write temp file then rename). */
function persist() {
  const snapshot = JSON.stringify(g.__kcwDb, null, 1);
  g.__kcwWrite = (g.__kcwWrite ?? Promise.resolve()).then(async () => {
    const tmp = FILE + ".tmp";
    await fs.promises.writeFile(tmp, snapshot);
    await fs.promises.rename(tmp, FILE);
  }).catch((e) => console.error("[db] write failed", e));
}

export const newId = (prefix: string) => `${prefix}_${crypto.randomBytes(8).toString("hex")}`;

export const db = {
  all<C extends Collection>(c: C): Item<C>[] { return load()[c] as Item<C>[]; },
  find<C extends Collection>(c: C, pred: (x: Item<C>) => boolean): Item<C> | undefined { return (load()[c] as Item<C>[]).find(pred); },
  get<C extends Collection>(c: C, id: string): Item<C> | undefined { return (load()[c] as Item<C>[]).find((x) => (x as { id: string }).id === id); },
  filter<C extends Collection>(c: C, pred: (x: Item<C>) => boolean): Item<C>[] { return (load()[c] as Item<C>[]).filter(pred); },
  insert<C extends Collection>(c: C, item: Item<C>): Item<C> { (load()[c] as Item<C>[]).push(item); persist(); return item; },
  update<C extends Collection>(c: C, id: string, patch: Partial<Item<C>>): Item<C> | undefined {
    const arr = load()[c] as Item<C>[];
    const idx = arr.findIndex((x) => (x as { id: string }).id === id);
    if (idx < 0) return undefined;
    arr[idx] = { ...arr[idx], ...patch, id } as Item<C>;
    persist();
    return arr[idx];
  },
  remove<C extends Collection>(c: C, id: string): boolean {
    const data = load();
    const before = (data[c] as Item<C>[]).length;
    (data[c] as Item<C>[]) = (data[c] as Item<C>[]).filter((x) => (x as { id: string }).id !== id) as never;
    persist();
    return (data[c] as Item<C>[]).length < before;
  },
  content(): SiteContent { return load().content; },
  setContent(patch: Partial<SiteContent>) { const d = load(); d.content = { ...d.content, ...patch }; persist(); return d.content; },
};
