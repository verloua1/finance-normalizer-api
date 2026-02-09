/**
 * Financial transaction normalizer using Google Gemini.
 * Used when GEMINI_API_KEY is set; falls back to rule-based normalizer on failure.
 */

import { GoogleGenAI } from "@google/genai";
import type { NormalizeInput, NormalizeOutput, Category } from "./normalizer";

const VALID_CATEGORIES: Category[] = [
  "Shopping",
  "Food & Drink",
  "Travel",
  "Transportation",
  "Entertainment",
  "Utilities",
  "Transfer",
  "Healthcare",
  "Subscription",
  "Other",
];

function buildPrompt(description: string, amount?: number, currency?: string): string {
  const parts = [`Raw transaction: ${description}`];
  if (amount != null) parts.push(`Amount: ${amount}`);
  if (currency) parts.push(`Currency: ${currency}`);
  return `You are a financial transaction normalizer. Given the raw transaction below, respond with ONLY a JSON object (no markdown, no explanation) with these exact keys:
- merchant: clean human-readable name (e.g. "Amazon", "Starbucks")
- category: exactly one of: ${VALID_CATEGORIES.join(", ")}
- normalized_description: cleaned description (single spaces, no trailing refs like *1234)

Example: {"merchant":"Amazon","category":"Shopping","normalized_description":"AMZN MKTP US"}

${parts.join("\n")}`;
}

function parseGeminiOutput(text: string): Partial<NormalizeOutput> | null {
  const trimmed = text.trim().replace(/^```json?\s*|\s*```$/g, "").trim();
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const merchant = typeof parsed.merchant === "string" ? parsed.merchant : undefined;
    const category = typeof parsed.category === "string" && VALID_CATEGORIES.includes(parsed.category as Category)
      ? (parsed.category as Category)
      : undefined;
    const normalized_description =
      typeof parsed.normalized_description === "string" ? parsed.normalized_description : undefined;
    if (merchant && category && normalized_description) {
      return { merchant, category, normalized_description };
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

export async function normalizeWithGemini(input: NormalizeInput): Promise<NormalizeOutput | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = buildPrompt(input.description, input.amount, input.currency);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.1,
        maxOutputTokens: 256,
      },
    });

    const text = response.text;
    if (!text) return null;

    const parsed = parseGeminiOutput(text);
    if (!parsed) return null;

    const currency = (input.currency || "USD").toUpperCase();
    return {
      merchant: parsed.merchant!,
      category: parsed.category!,
      normalized_description: parsed.normalized_description!,
      ...(input.amount != null && { amount: Math.abs(Number(input.amount)) }),
      currency,
    };
  } catch {
    return null;
  }
}
