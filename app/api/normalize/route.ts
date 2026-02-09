import { NextRequest, NextResponse } from "next/server";
import { normalizeTransaction, type NormalizeInput } from "@/lib/normalizer";
import { normalizeWithGemini } from "@/lib/normalizer-gemini";
import {
  hashApiKey,
  getKeyRecord,
  consumeCredit,
  addCreditsToKey,
} from "@/lib/redis";

function getApiKey(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7).trim();
  return req.headers.get("x-api-key")?.trim() ?? null;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = getApiKey(req);
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing API key. Use Authorization: Bearer <key> or X-API-Key header." },
        { status: 401 }
      );
    }

    const keyHash = hashApiKey(apiKey);
    const record = await getKeyRecord(keyHash);
    if (!record) {
      return NextResponse.json({ error: "Invalid API key." }, { status: 401 });
    }

    const result = await consumeCredit(keyHash);
    if (!result.ok) {
      return NextResponse.json(
        { error: "Insufficient credits. Purchase more at the dashboard." },
        { status: 402 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const description =
      typeof body.description === "string"
        ? body.description
        : body.raw ?? body.transaction_description ?? "";
    if (!description) {
      return NextResponse.json(
        { error: "Missing 'description' (or 'raw' / 'transaction_description') in JSON body." },
        { status: 400 }
      );
    }

    const input: NormalizeInput = {
      description,
      amount: typeof body.amount === "number" ? body.amount : undefined,
      currency: typeof body.currency === "string" ? body.currency : undefined,
    };

    let normalized;
    let creditsRemaining = result.remaining;
    try {
      normalized = await normalizeWithGemini(input);
      if (!normalized) normalized = normalizeTransaction(input);
      else {
        if (input.amount != null) normalized.amount = Math.abs(Number(input.amount));
        normalized.currency = (input.currency || "USD").toUpperCase();
      }
    } catch (e) {
      creditsRemaining = await addCreditsToKey(keyHash, 1);
      normalized = normalizeTransaction(input);
    }

    return NextResponse.json({
      ...normalized,
      credits_remaining: creditsRemaining,
    });
  } catch (e) {
    console.error("Normalize error:", e);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
