# Paper & Play

Personalised stickers, colouring books, worksheets and activity books for kids aged 2–12, with a store and Amazon outbound shopping.

## Run it
```
npm install
cp .env.example .env.local   # then edit values
npm run dev                  # http://localhost:3000
```
The first start creates `data/db.json` with demo products and an admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).
**Change the admin password before deploying.**

## What's inside
| Area | Where |
|---|---|
| Brand theme (black + logo yellow) | `tailwind.config.ts`, `src/app/globals.css`, `Logo` in `src/components/ui.tsx` |
| Sticker Creator Studio (Konva drag/resize/rotate, sheets, PNG/PDF) | `src/app/studio/stickers/editor.tsx`, `src/lib/stickers.ts`, `src/lib/sticker-svg.ts` |
| Colouring book generator | `src/lib/colouring.ts`, `src/app/studio/colouring` |
| Worksheet generator (17 types × 3 levels) | `src/lib/worksheets.ts`, `src/app/studio/worksheets` |
| Activity books | `src/lib/activity.ts`, `src/app/studio/activity-books` |
| PDF/PNG export (300 DPI, A4/Letter, 3 mm bleed + crop marks) | `src/lib/pdf.ts` |
| Original illustration library | `src/lib/art.ts` |
| Shop, cart, Razorpay checkout, reviews, wishlist | `src/app/shop`, `src/app/cart`, `src/app/api/orders` |
| Amazon outbound links + affiliate tag + click tracking | `src/lib/amazon.ts`, `src/app/api/amazon/go` |
| AI planner (Claude) + image API + moderation + fallback | `src/lib/ai.ts`, `src/app/ai` |
| Parent accounts (email/password, Google OAuth, JWT cookie) | `src/lib/auth.ts`, `src/app/api/auth` |
| Admin dashboard | `src/app/admin`, `src/app/api/admin` |

## Integrations (all optional; safe fallbacks)
- **Payments:** with `RAZORPAY_KEY_ID/SECRET` checkout uses Razorpay. Without them orders complete in a clearly labelled **demo mode**. Stripe isn't wired in yet.
- **Google sign-in:** set `GOOGLE_CLIENT_ID/SECRET`; redirect URI `APP_URL/api/auth/google/callback`.
- **AI:** `ANTHROPIC_API_KEY` for planning; `IMAGE_API_KEY` for illustrations. Without them you get the rule-based planner and template library.
- **Amazon:** set `AMAZON_TAG_IN` (etc.). We build tagged product/search links only. Amazon can't print customer files sent from another site, and KDP is for publishing finished books, so personalised designs are printed at home or at a print shop. `fetchLiveOffer` in `src/lib/amazon.ts` is the hook for PA-API / Creators API data once your Associates account qualifies.

## Production notes
- Storage is a JSON file behind a small repository API (`src/lib/db.ts`). Swap it for MongoDB before running more than one server instance. Each collection maps 1:1.
- Admin uploads go to `data/uploads`; move them to S3/Cloudinary for production.
- Rate limiting is in-memory; use Redis when you scale out.
