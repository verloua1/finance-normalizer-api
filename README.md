# Finance Normalizer API

Sell API calls that normalize bank/credit card transaction descriptions into clean **merchant names** and **categories**. One TypeScript API on Vercel, Stripe for payments, Upstash Redis for credits.

## Quick start

1. **Clone and install**
   ```bash
   cd apiease && npm install
   ```

2. **Environment variables**  
   Copy `.env.example` to `.env.local` and set:
   - `STRIPE_SECRET_KEY` – Stripe secret key (rotate if it was ever exposed).
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` – Stripe publishable key.
   - `STRIPE_WEBHOOK_SECRET` – From Stripe Dashboard → Developers → Webhooks (add endpoint `https://your-domain.vercel.app/api/webhooks/stripe`, event `checkout.session.completed`).
   - `STRIPE_PRICE_1000`, `STRIPE_PRICE_5000`, `STRIPE_PRICE_25000` – Create 3 one-time products in Stripe (e.g. $5 / $20 / $75) and paste each **Price ID** (starts with `price_`).
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` – From Vercel: add **Upstash Redis** in Storage/Marketplace and link the project.
   - **Optional:** `GEMINI_API_KEY` – From [Google AI Studio](https://aistudio.google.com/apikey). When set, normalization uses **Gemini 2.0 Flash** for better merchant/category detection; otherwise the built-in rule-based normalizer is used. See `docs/API_RESEARCH.md` for pricing (very low cost per call).

3. **Run locally**
   ```bash
   npm run dev
   ```
   - Home: http://localhost:3000  
   - Buy credits → Stripe Checkout → success page shows API key.  
   - Call `POST /api/normalize` with `Authorization: Bearer <api_key>` and body `{ "description": "AMZN MKTP US*1234" }`.

4. **Deploy on Vercel**
   - Push to GitHub, import project in Vercel, add the same env vars (and `NEXT_PUBLIC_APP_URL=https://finance-normalizer-api1.vercel.app`).
   - In Stripe, set the webhook URL to `https://finance-normalizer-api1.vercel.app/api/webhooks/stripe`.

## API

- **POST /api/normalize**  
  - Headers: `Authorization: Bearer <api_key>` or `X-API-Key: <api_key>`.  
  - Body: `{ "description": "raw bank text", "amount": -49.99, "currency": "USD" }` (only `description` required).  
  - Response: `{ merchant, category, normalized_description, amount?, currency, credits_remaining }`.  
  - Each successful call consumes 1 credit.

- **POST /api/checkout**  
  - Body: `{ "priceId": "price_xxx", "email": "optional" }`.  
  - Returns `{ url }` to redirect to Stripe Checkout.

- **GET /api/success?session_id=xxx**  
  - After payment, use this (or the success page) to retrieve the API key for that session once.

## Normalizer behavior

- If **GEMINI_API_KEY** is set, the API uses **Google Gemini 2.0 Flash** for normalization (better accuracy, very low cost per call). See `docs/API_RESEARCH.md` for OpenAI vs Gemini pricing and why Gemini is used.
- If the key is missing or Gemini fails, the built-in **rule-based** normalizer is used and the request still succeeds. Failed Gemini calls do not charge the user (credit is refunded).

## Making money

- Use **one-time credit packs** (no subscription) so setup is minimal.
- Create 3 Stripe products (e.g. 1k calls $5, 5k $20, 25k $75) and set the Price IDs in env.
- Cost: Vercel free tier + Upstash free tier + Stripe fees. Revenue = price per pack minus Stripe.

## Security

- **Never** commit or share `STRIPE_SECRET_KEY` or Redis tokens. Rotate the Stripe secret key if it was ever exposed.
- API keys are hashed in Redis; only the plain key is shown once on the success page.
