# DesignNest

A premium digital-products storefront built with Next.js, React and TypeScript.

## Included in the first storefront build
- Responsive premium storefront and navigation
- Product category filters and live search
- Product cards with INR pricing, wishlist interaction and shopping-bag state
- Creator-focused editorial landing page
- Mobile navigation and newsletter interaction placeholders

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Environment
Copy `.env.example` to `.env.local`. Razorpay credentials must remain server-side. Do not commit real API keys.

## Next implementation milestones
1. Product catalogue and admin management backed by Supabase.
2. Razorpay order creation and signature verification on the server.
3. Customer accounts, order history and protected digital downloads.
4. Production QA, legal pages, refund policy and deployment.

The current storefront uses sample products and illustrative prices. It is not yet a live commerce checkout.
