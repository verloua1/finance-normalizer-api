# Deployment Checklist

## Quick Start

1. **Deploy to Vercel**
   - Push code to GitHub
   - Import repo in Vercel → Deploy

2. **Create Stripe Products** (Dashboard → Products)
   - 1,000 calls → $5 → Copy Price ID → `STRIPE_PRICE_1000`
   - 5,000 calls → $20 → Copy Price ID → `STRIPE_PRICE_5000`
   - 25,000 calls → $75 → Copy Price ID → `STRIPE_PRICE_25000`

3. **Add Vercel Environment Variables**
   ```
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_... (create after webhook setup)
   STRIPE_PRICE_1000=price_...
   STRIPE_PRICE_5000=price_...
   STRIPE_PRICE_25000=price_...
   UPSTASH_REDIS_REST_URL=... (auto-added when you add Redis)
   UPSTASH_REDIS_REST_TOKEN=... (auto-added)
   NEXT_PUBLIC_APP_URL=https://finance-normalizer-api1.vercel.app
   GEMINI_API_KEY=... (optional)
   ```

4. **Set Up Stripe Webhook**
   - URL: `https://finance-normalizer-api1.vercel.app/api/webhooks/stripe`
   - Event: `checkout.session.completed`
   - Copy signing secret → `STRIPE_WEBHOOK_SECRET`

5. **Add Upstash Redis** (Vercel → Storage → Upstash Redis)

6. **Test**: Buy credits → Get API key → Test `/api/normalize`

## Security

⚠️ **Rotate Stripe secret key** if it was ever exposed in chat/logs.
