"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const API_BASE =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || "";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError("Missing session. Did you complete checkout?");
      return;
    }
    fetch(`${API_BASE}/api/success?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.api_key) setApiKey(data.api_key);
        else setError(data.error || "Could not load API key.");
      })
      .catch(() => setError("Network error. Try again."));
  }, [sessionId, API_BASE]);

  if (error) {
    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "2rem 1rem" }}>
        <h1 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Something went wrong</h1>
        <p style={{ color: "var(--muted)" }}>{error}</p>
        <a href="/" style={{ color: "var(--accent)", marginTop: "1rem", display: "inline-block" }}>
          Back to home
        </a>
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "2rem 1rem" }}>
        <p style={{ color: "var(--muted)" }}>Loading your API key…</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>You’re set</h1>
      <p style={{ color: "var(--muted)", marginBottom: "1rem" }}>
        Copy your API key below. We won’t show it again.
      </p>
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid #333",
          borderRadius: 8,
          padding: "1rem",
          marginBottom: "1rem",
          wordBreak: "break-all",
          fontFamily: "monospace",
          fontSize: "0.9rem",
        }}
      >
        {apiKey}
      </div>
      <button
        onClick={() => {
          navigator.clipboard.writeText(apiKey);
          alert("Copied to clipboard.");
        }}
        style={{
          padding: "0.5rem 1rem",
          background: "var(--accent)",
          color: "var(--bg)",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        Copy key
      </button>
      <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginTop: "1.5rem" }}>
        Use it in the <code style={{ background: "var(--surface)", padding: "2px 6px", borderRadius: 4 }}>Authorization: Bearer &lt;key&gt;</code> header when calling <code>/api/normalize</code>.
      </p>
      <a href="/" style={{ color: "var(--accent)", marginTop: "1rem", display: "inline-block" }}>
        Back to home
      </a>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div style={{ maxWidth: 560, margin: "0 auto", padding: "2rem 1rem" }}><p style={{ color: "var(--muted)" }}>Loading…</p></div>}>
      <SuccessContent />
    </Suspense>
  );
}
