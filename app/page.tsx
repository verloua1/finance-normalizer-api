"use client";

import { useState, useEffect } from "react";

const API_BASE =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || "";

type PriceRow = {
  priceId: string;
  credits: number;
  label: string;
  price: string;
};

export default function Home() {
  const [prices, setPrices] = useState<PriceRow[]>([]);
  const [loading, setLoading] = useState<string | null>(null);
  const [email, setEmail] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/prices`)
      .then((r) => r.json())
      .then(setPrices)
      .catch(() => setPrices([]));
  }, [API_BASE]);

  async function handleBuy(priceId: string) {
    setLoading(priceId);
    try {
      const res = await fetch(`${API_BASE}/api/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId, email: email || undefined }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || "Checkout failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1rem" }}>
      <header style={{ marginBottom: "2.5rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.5rem" }}>
          Finance Normalizer API
        </h1>
        <p style={{ color: "var(--muted)", margin: 0 }}>
          Turn messy bank descriptions into clean merchant names and categories. One API call per transaction.
        </p>
      </header>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>Pricing</h2>
        <p style={{ color: "var(--muted)", marginBottom: "1rem", fontSize: "0.95rem" }}>
          Buy credits once. Use until they run out. No subscription.
        </p>
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.9rem" }}>
            Email (optional, for receipt)
          </label>
          <input
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              maxWidth: 320,
              padding: "0.5rem 0.75rem",
              background: "var(--surface)",
              border: "1px solid #333",
              borderRadius: 6,
              color: "var(--text)",
            }}
          />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
          {prices.length === 0 && (
            <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
              Configure STRIPE_PRICE_1000, STRIPE_PRICE_5000, STRIPE_PRICE_25000 in Vercel env to show prices.
            </p>
          )}
          {prices.map((p, i) => (
            <div
              key={p.priceId}
              style={{
                flex: "1 1 160px",
                minWidth: 160,
                padding: "1.25rem",
                background: "var(--surface)",
                border: i === 1 ? "1px solid var(--accent)" : "1px solid #333",
                borderRadius: 8,
                position: "relative",
              }}
            >
              {i === 1 && (
                <span
                  style={{
                    position: "absolute",
                    top: -10,
                    right: 12,
                    fontSize: "0.7rem",
                    background: "var(--accent)",
                    color: "var(--bg)",
                    padding: "2px 8px",
                    borderRadius: 4,
                  }}
                >
                  Best value
                </span>
              )}
              <div style={{ fontSize: "1.25rem", fontWeight: 600 }}>{p.price}</div>
              <div style={{ color: "var(--muted)", fontSize: "0.9rem", marginBottom: "1rem" }}>
                {p.label}
              </div>
              <button
                onClick={() => handleBuy(p.priceId)}
                disabled={!!loading}
                style={{
                  width: "100%",
                  padding: "0.6rem 1rem",
                  background: i === 1 ? "var(--accent)" : "var(--surface)",
                  border: i === 1 ? "none" : "1px solid #555",
                  borderRadius: 6,
                  color: i === 1 ? "var(--bg)" : "var(--text)",
                  cursor: loading ? "wait" : "pointer",
                  fontWeight: 600,
                }}
              >
                {loading === p.priceId ? "..." : "Buy credits"}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>API</h2>
        <p style={{ color: "var(--muted)", marginBottom: "0.75rem", fontSize: "0.95rem" }}>
          POST to <code style={{ background: "var(--surface)", padding: "2px 6px", borderRadius: 4 }}>/api/normalize</code> with your API key and transaction.
        </p>
        <pre
          style={{
            background: "var(--surface)",
            padding: "1rem",
            borderRadius: 8,
            overflow: "auto",
            fontSize: "0.8rem",
            border: "1px solid #333",
          }}
        >
{`POST ${API_BASE || "https://your-domain.vercel.app"}/api/normalize
Authorization: Bearer fn_your_api_key
Content-Type: application/json

{
  "description": "AMZN MKTP US*1234",
  "amount": -49.99,
  "currency": "USD"
}

→ {
  "merchant": "Amazon",
  "category": "Shopping",
  "normalized_description": "AMZN MKTP US",
  "amount": 49.99,
  "currency": "USD",
  "credits_remaining": 999
}`}
        </pre>
      </section>
    </div>
  );
}
