# DesignNest — development, payments and deployment

## What was broken / why it didn't open

This repository is a **Next.js 15 / React 19 project**, not a standalone HTML file. Opening `app/page.tsx` directly, using a static HTML server, or uploading source folders as static GitHub Pages content will not run it. The frontend cart previously only displayed “checkout setup coming next”; the Razorpay API routes existed but were never invoked by the storefront. The existing README also explicitly described checkout as unfinished. These are code-confirmed findings, not proof of the exact browser error the user saw.

## Work on the repair branch

```bash
git clone https://github.com/anirudhpratapsinghmba-source/designnest.git
cd designnest
git checkout fix/storefront-checkout-2026-12
npm install
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Visit **http://localhost:3000**. Use a supported current Node.js LTS release (Node 22 LTS recommended for this Next 15 project). Do not open TSX files in the browser. Use `npm run build` and `npm run start` to test production.

## Preserved functionality

The original premium layout, animations, mobile menu, search, wishlist, bag, product cards and category filters remain intact. Categories include Reel Bundles, Canva Templates (including Canva designs), ChatGPT Prompts, Social Media Kits and Planners & E-books. Product data and prices are examples until actual licensed products are uploaded.

## Razorpay test-mode setup

1. Generate **test** API credentials in Razorpay. Keep `RAZORPAY_KEY_SECRET` private.
2. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in local `.env.local` and in deployment server environment variables. Never prefix the secret with `NEXT_PUBLIC_`.
3. Restart the dev server, add products and click the bag or floating **Checkout** action.
4. Server endpoint `POST /api/razorpay/create-order` accepts product IDs and recomputes the price from a server-side catalogue, returning order ID + public key.
5. Razorpay Checkout sends IDs/signature to `POST /api/razorpay/verify-payment`. The server checks the signature with HMAC SHA-256 and timing-safe comparison.
6. **Important production gap:** signature verification alone does not establish authorized fulfillment. Before real sales, persist the order ID/cart/amount in a database, verify it matches the payment and expected order, inspect captured/paid status (or verified Razorpay webhook), make fulfillment idempotent and provide signed expiry-limited downloads. Do not fulfill real files from this demo success message. Add support email, policies, refund rules and legal pages.

## Deploy

**Vercel (recommended for server API routes)**: import the GitHub repo; select Next.js; leave project root at `./`; build command `npm run build`; deploy with `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` configured in the environment. Use test keys for staging; redeploy after adding variables. Test the public HTTPS URL, including API routes and signature verification. GitHub Pages is *not* appropriate for these server routes without a separate backend.

## Test checklist

- [ ] `npm install`, `npx tsc --noEmit` and `npm run build` pass.
- [ ] Home page opens at localhost and production HTTPS URL (not a GitHub source-code URL).
- [ ] Mobile navigation, category buttons, search, wishlist and bag respond.
- [ ] Responsive at 320, 375, 768 and 1440 CSS px; no horizontal overflow.
- [ ] Every required product category is selectable; empty search handled.
- [ ] Cart deduplicates products and totals are recomputed on the server.
- [ ] Missing payment credentials return an understandable error; no secret is exposed to browser.
- [ ] Razorpay test checkout opens; dismiss/cancel works; success verifies on server; invalid signature fails.
- [ ] Transaction records and product fulfillment are implemented and independently tested before live mode.
- [ ] Refund/contact/privacy/terms and digital-download license pages are reviewed before launch.

**Status:** Proposed repair branch. Not a live published storefront; real Razorpay payments and digital delivery are not production-ready.
