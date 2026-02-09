import { NextResponse } from "next/server";

export async function GET() {
  const list = [
    process.env.STRIPE_PRICE_1000 && {
      priceId: process.env.STRIPE_PRICE_1000,
      credits: 1000,
      label: "1,000 API calls",
      price: "$5",
    },
    process.env.STRIPE_PRICE_5000 && {
      priceId: process.env.STRIPE_PRICE_5000,
      credits: 5000,
      label: "5,000 API calls",
      price: "$20",
    },
    process.env.STRIPE_PRICE_25000 && {
      priceId: process.env.STRIPE_PRICE_25000,
      credits: 25000,
      label: "25,000 API calls",
      price: "$75",
    },
  ].filter(Boolean);
  return NextResponse.json(list);
}
