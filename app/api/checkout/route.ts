import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Missing STRIPE_SECRET_KEY");
  return new Stripe(key, { apiVersion: "2025-02-24.acacia" });
}

function getCreditPacks(): Record<string, { credits: number; name: string }> {
  const p: Record<string, { credits: number; name: string }> = {};
  const p1000 = process.env.STRIPE_PRICE_1000;
  const p5000 = process.env.STRIPE_PRICE_5000;
  const p25000 = process.env.STRIPE_PRICE_25000;
  if (p1000) p[p1000] = { credits: 1000, name: "1,000 API calls" };
  if (p5000) p[p5000] = { credits: 5000, name: "5,000 API calls" };
  if (p25000) p[p25000] = { credits: 25000, name: "25,000 API calls" };
  return p;
}

export async function POST(req: NextRequest) {
  try {
    const { priceId, email } = await req.json().catch(() => ({}));
    const CREDIT_PACKS = getCreditPacks();
    const pack = priceId && CREDIT_PACKS[priceId];
    if (!pack) {
      return NextResponse.json(
        {
          error:
            "Invalid priceId. Set STRIPE_PRICE_1000, STRIPE_PRICE_5000, STRIPE_PRICE_25000 in env and pass priceId in body.",
        },
        { status: 400 }
      );
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/`,
      customer_email: email || undefined,
      metadata: { credits: String(pack.credits), pack: pack.name },
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (e) {
    console.error("Checkout error:", e);
    return NextResponse.json({ error: "Checkout failed." }, { status: 500 });
  }
}
