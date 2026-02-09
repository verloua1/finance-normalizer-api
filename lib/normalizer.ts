/**
 * Financial transaction normalizer: raw description → merchant + category.
 * Optimized for bank/credit card transaction strings (e.g. "AMZN MKTP US*1234").
 */

export type Category =
  | "Shopping"
  | "Food & Drink"
  | "Travel"
  | "Transportation"
  | "Entertainment"
  | "Utilities"
  | "Transfer"
  | "Healthcare"
  | "Subscription"
  | "Other";

export interface NormalizeInput {
  description: string;
  amount?: number;
  currency?: string;
}

export interface NormalizeOutput {
  merchant: string;
  category: Category;
  normalized_description: string;
  amount?: number;
  currency: string;
}

// Known patterns: regex or string match → { merchant, category }
const PATTERNS: Array<{
  pattern: RegExp | string;
  merchant: string;
  category: Category;
}> = [
  { pattern: /amzn\s*mktp|amazon\.com|amazon\s/i, merchant: "Amazon", category: "Shopping" },
  { pattern: /uber\s*eat|ubereats/i, merchant: "Uber Eats", category: "Food & Drink" },
  { pattern: /uber\s*trip|uber\s*[a-z]{3}\s/i, merchant: "Uber", category: "Transportation" },
  { pattern: /lyft\s/i, merchant: "Lyft", category: "Transportation" },
  { pattern: /netflix/i, merchant: "Netflix", category: "Subscription" },
  { pattern: /spotify/i, merchant: "Spotify", category: "Subscription" },
  { pattern: /apple\.com\/bill|apple\s*store|itunes/i, merchant: "Apple", category: "Shopping" },
  { pattern: /google\s*pay|g\s*pay|google\s*store/i, merchant: "Google", category: "Shopping" },
  { pattern: /starbucks|starbucks\s*store/i, merchant: "Starbucks", category: "Food & Drink" },
  { pattern: /mcdonald|mcd\s/i, merchant: "McDonald's", category: "Food & Drink" },
  { pattern: /doordash|door\s*dash/i, merchant: "DoorDash", category: "Food & Drink" },
  { pattern: /grubhub/i, merchant: "Grubhub", category: "Food & Drink" },
  { pattern: /walmart|wal-mart/i, merchant: "Walmart", category: "Shopping" },
  { pattern: /costco/i, merchant: "Costco", category: "Shopping" },
  { pattern: /target\s*store|target\.com/i, merchant: "Target", category: "Shopping" },
  { pattern: /paypal/i, merchant: "PayPal", category: "Transfer" },
  { pattern: /venmo/i, merchant: "Venmo", category: "Transfer" },
  { pattern: /zelle/i, merchant: "Zelle", category: "Transfer" },
  { pattern: /electric\s*company|power\s*company|utility/i, merchant: "Utilities", category: "Utilities" },
  { pattern: /water\s*company|water\s*bill/i, merchant: "Water Utility", category: "Utilities" },
  { pattern: /gas\s*company|gas\s*bill/i, merchant: "Gas Utility", category: "Utilities" },
  { pattern: /insurance\s*premium|geico|state\s*farm|allstate/i, merchant: "Insurance", category: "Utilities" },
  { pattern: /hospital|clinic|doctor|medical|pharmacy|cvs\s*pharmacy|walgreens/i, merchant: "Healthcare", category: "Healthcare" },
  { pattern: /airline|delta|united\s*air|american\s*air|southwest|jetblue/i, merchant: "Airlines", category: "Travel" },
  { pattern: /hotel|marriott|hilton|hyatt|airbnb/i, merchant: "Lodging", category: "Travel" },
  { pattern: /shell\s*oil|chevron|exxon|mobil\s*gas|bp\s*gas/i, merchant: "Gas Station", category: "Transportation" },
  { pattern: /disney\+|hulu|hbo\s*max|prime\s*video/i, merchant: "Streaming", category: "Entertainment" },
  { pattern: /steam|playstation|xbox|nintendo/i, merchant: "Gaming", category: "Entertainment" },
];

function cleanDescription(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/\*+\d*$/i, "")
    .trim();
}

export function normalizeTransaction(input: NormalizeInput): NormalizeOutput {
  const raw = (input.description || "").trim();
  const cleaned = cleanDescription(raw);
  const currency = (input.currency || "USD").toUpperCase();

  for (const { pattern, merchant, category } of PATTERNS) {
    const match =
      typeof pattern === "string"
        ? raw.toLowerCase().includes(pattern.toLowerCase())
        : pattern.test(raw);
    if (match) {
      return {
        merchant,
        category,
        normalized_description: cleaned,
        ...(input.amount != null && { amount: Math.abs(Number(input.amount)) }),
        currency,
      };
    }
  }

  // Fallback: use first meaningful token as merchant, category "Other"
  const tokens = cleaned.split(/\s+/).filter((t) => t.length > 1 && !/^\d+$/.test(t));
  const merchant = tokens[0] || cleaned || "Unknown";
  return {
    merchant: merchant.length > 2 ? merchant : cleaned || "Unknown",
    category: "Other",
    normalized_description: cleaned,
    ...(input.amount != null && { amount: Math.abs(Number(input.amount)) }),
    currency,
  };
}
