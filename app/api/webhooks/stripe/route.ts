import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createKeyAndCredits, setSessionApiKey, hashApiKey } from "@/lib/redis";

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Missing STRIPE_SECRET_KEY");
  return new Stripe(key, { apiVersion: "2025-02-24.acacia" });
}

function generateApiKey(): string {
  const prefix = "fn_";
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let key = prefix;
  for (let i = 0; i < 32; i++) {
    key += chars[Math.floor(Math.random() * chars.length)];
  }
  return key;
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: "Missing signature or webhook secret" }, { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const credits = parseInt(session.metadata?.credits ?? "0", 10);
  if (credits < 1) {
    console.error("No credits in session metadata:", session.id);
    return NextResponse.json({ received: true });
  }

  const apiKey = generateApiKey();
  const keyHash = hashApiKey(apiKey);
  const email = (session.customer_email || session.customer_details?.email || "") as string;

  try {
    await createKeyAndCredits(keyHash, credits, email);
    await setSessionApiKey(session.id, apiKey);
  } catch (e) {
    console.error("Redis error in webhook:", e);
    return NextResponse.json({ error: "Storage error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
