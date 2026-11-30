# DVYZE: your personal fashion dashboard

A personal fashion intelligence platform for men: digital wardrobe, AI stylist, editorial trend feed, ranked shopping discovery, budget, saved items with price tracking, outfit calendar, grooming, a curated shop and a single paid membership.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Supabase (Postgres, Auth, Storage, RLS) · Claude API · Stripe · Open-Meteo.

## Run it

```bash
npm install
cp .env.example .env.local   # optional, everything works without keys
npm run dev                  # http://localhost:3000
```

With no keys set, DVYZE runs in **demo mode**. Data is stored in the browser and comes with a labelled sample wardrobe, so every screen works straight away. Each integration switches on when its environment variables are present. **Settings → Integrations** shows what is live.

## Integration status

| Service | Without keys | With keys | Variables |
|---|---|---|---|
| Weather | **Live** (Open-Meteo, no key) | n/a | n/a |
| Database / auth / photo storage | Browser storage, demo account | Supabase with email + password or magic link, RLS, private storage bucket | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| AI stylist | DVYZE's rule-based outfit engine (uses only owned items) | Claude, given wardrobe, profile, weather, budget and occasions as context; returned item IDs are checked against the wardrobe | `ANTHROPIC_API_KEY` (`ANTHROPIC_MODEL` optional) |
| Payments | Demo membership toggle (no charge) | Stripe Checkout, Billing Portal (cancel and update card) and a webhook that syncs `subscriptions` | `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_ANNUAL`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SITE_URL` |
| What's Hot? news | Researched snapshot of 14 real stories with source links, compiled 27 Nov 2026 | Live NewsAPI or GNews articles merged in, refreshed hourly | `NEWSAPI_KEY` or `GNEWS_API_KEY` |
| Brand products (Buck Mason, Aimé Leon Dore, VIVET, Represent) | **Live automatically on deploy** where the brand publishes a public Shopify catalogue (`/products.json`): real product photos, prices, in-stock sizes, links back to the brand. Refreshed every 6 hours. Brands without a public feed fall back to samples | Optional `BRAND_FEEDS_DISABLED=buckmason,ald` or `all` |
| Retailer products | Clearly labelled **sample listings**. No retailer is shown as monitored | Awin product feeds → `retailer_products` → price history, plus price-drop and restock notifications | `AWIN_API_TOKEN`, `AWIN_PUBLISHER_ID`, `AWIN_ADV_<RETAILER>` per approved advertiser, `CRON_SECRET` |
| Rakuten (MR PORTER, Selfridges, A&F) | Adapter stub | Needs field mapping after the programme approves you | `RAKUTEN_API_TOKEN` |
| URL import | Works on the server (reads public JSON-LD / Open Graph data; SSRF-guarded). If a site blocks it, the manual form opens | n/a | n/a |

## Supabase setup

1. Create a project, then run `supabase/migrations/0001_init.sql` in the SQL editor. It creates all 22 tables, indexes, triggers, RLS policies, the private `wardrobe` storage bucket and the retailer directory.
2. In Auth → URL configuration, add your site URL.
3. Add the three Supabase variables. New users go through the style onboarding.

## Stripe setup (test mode first)

1. Create a product, "DVYZE Intelligence", with two recurring prices: £5.99/month and £59.99/year. Put the price IDs in env.
2. Add a webhook to `https://YOUR_DOMAIN/api/stripe/webhook` for `checkout.session.completed` and `customer.subscription.created`, `customer.subscription.updated` and `customer.subscription.deleted`.
3. Turn on the Customer Portal (Settings → Billing → Customer portal) with cancellation allowed.

## Retailer sync

Schedule `GET /api/cron/sync-retailers` with the header `Authorization: Bearer $CRON_SECRET` (for example, Vercel Cron every 6 hours). The sync uses permitted feeds only: no scraping behind logins, no CAPTCHA bypass. A new source is added as a `RetailerAdapter` in `src/lib/integrations/retailers/`.

## Architecture

```
src/lib/data/        adapters.ts (Local + Supabase, same interface) · store.tsx (state, optimistic CRUD) · seed.ts
src/lib/engine/      recommend.ts (5-factor scoring, weights configurable, sponsored never read)
                     wardrobe.ts (gaps, duplicates, wear, colour, seasons, patterns) · stylist.ts · adviser.ts · colour.ts
src/lib/integrations weather.ts · news.ts · retailers/{awin,rakuten,index,types}.ts
src/lib/catalogue/   retailers.ts · sample-products.ts (flagged) · trend-stories.ts (sourced)
src/app/api/         stylist · news · products · import-url · integrations · stripe/{checkout,portal,webhook} · cron/sync-retailers
supabase/migrations/ 0001_init.sql
```

Free: wardrobe, outfits, calendar, budget, saved, feed, discover, and 5 stylist messages a day. **Intelligence:** unlimited stylist, Purchase Adviser, price alerts, full wardrobe report and custom ranking weights.

## Before taking real payments

- [ ] Run the migration and connect Supabase; test sign-up, onboarding, RLS (try reading another user's rows) and photo upload.
- [ ] Stripe in test mode end to end (checkout → webhook → gated features → portal cancel), then live keys.
- [ ] **Enforce membership on the server:** check `subscriptions` for the stylist message limit inside `/api/stylist` (it is currently client-side), and add rate limiting to `/api/stylist` and `/api/import-url`.
- [ ] Terms, privacy policy (UK GDPR: wardrobe photos are personal data), cookie notice, affiliate disclosure page, account-deletion flow (currently "contact support").
- [ ] Confirm each brand is happy with DVYZE showing its catalogue (or move them to an affiliate feed). Add official logo files to `logo_url` once you have brand assets.
- [ ] Apply to the Awin / Rakuten programmes; map advertiser IDs. Until then Discover stays on labelled sample data.
- [ ] News provider licence: check whether it allows showing publisher images. If not, keep the licensed mood photography.
- [ ] Register with the ICO; check VAT treatment of the £5.99 price.
- [ ] Error monitoring (e.g. Sentry) and uptime checks; deploy on Vercel with env vars set.

## Content and honesty rules built in

- Sample products carry a "Sample" badge, have no verified sizes and show unknown stock. Their links go to the retailer's men's landing page, never a made-up product URL.
- Trend stages are labelled as editorial judgements. No popularity numbers are invented.
- The stylist only builds outfits from owned items. Anything else appears under "Purchase ideas (you don't own these)".
- Ranking ignores commission. Sponsored items are labelled.
- All photography is from Unsplash under the Unsplash License and is hotlinked as Unsplash asks. News images are captioned "illustrative".

## Trend signals (what's actually hot)

- **News feeds, free, on by default.** Streetwear (Hypebeast, Highsnobiety, Sneaker News), smart casual (Permanent Style, Put This On, Die, Workwear!, FashionBeans, Ivy Style, GQ, Esquire UK) and high fashion (BoF, WWD, Vogue, Dazed, i-D). Sources live in `src/lib/signals/sources.ts`. Dead feeds are skipped and listed at `/api/integrations`.
- **TikTok and style figures, via Apify.** Add `APIFY_TOKEN` and `CRON_SECRET` in Vercel. The daily cron (`/api/cron/signals`) creates the Apify tasks and starts the runs. Watch terms: `src/lib/signals/terms.ts`. Style figures: `src/lib/signals/figures.ts`.
- **Claude.** With `ANTHROPIC_API_KEY`, every story gets a "for you" line and each style-figure post gets an outfit description.
- **Heat score.** Built only from measured counts (TikTok views and week-on-week change, stories and outlets, figures wearing it). The evidence is shown next to every score.
