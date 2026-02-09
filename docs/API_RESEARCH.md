# API Pricing Research: OpenAI vs Google Gemini

## Summary

For the Finance Normalizer API (small, structured prompts per transaction), **Google Gemini** is the better choice: much lower cost per call and sufficient quality. OpenAI is viable if you need maximum accuracy and are willing to pay more.

---

## Google Gemini (recommended)

- **Source:** [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing), [Billing](https://ai.google.dev/gemini-api/docs/billing).

### Models and pricing (per 1M tokens)

| Model              | Input    | Output   | Notes                          |
|--------------------|----------|----------|---------------------------------|
| **Gemini 2.0 Flash** | $0.10    | $0.40    | Best value; single pricing     |
| Gemini 2.5 Pro    | $1.25    | $10.00   | Higher quality                  |
| Gemini 1.5 Flash   | Free tier available (rate limits) |  |

### For this project

- Use **Gemini 2.0 Flash** for normalization.
- Each request: ~100–300 input tokens (system prompt + one transaction), ~50–150 output tokens (JSON).
- **Rough cost per call:** ~\$0.0001–0.0003 (well under 1 cent).
- Free tier (Gemini 1.5 Flash) has limits (e.g. 15 req/min, 1M tokens/min); paid tier has higher limits and no training on your data.

### Getting an API key

- [Google AI Studio](https://aistudio.google.com/apikey) → Create API key.
- Set `GEMINI_API_KEY` in Vercel (and `.env.local` for dev). Never expose in client code.

---

## OpenAI

- **Source:** [OpenAI Pricing](https://platform.openai.com/docs/pricing), [Help Center](https://help.openai.com/en/articles/7127956-how-much-does-gpt-4-cost).

### Models and pricing (per 1M tokens)

| Model           | Input   | Output   |
|-----------------|---------|----------|
| **GPT-4 Turbo** (128k) | $10.00 | $30.00   |
| GPT-4 (8k)      | $30.00  | $60.00   |
| GPT-4o / GPT-4.1 | Varies; generally lower than GPT-4 | |

### For this project

- GPT-4 Turbo: **~\$0.01–0.03+ per normalization call** (input + output).
- Much more expensive than Gemini 2.0 Flash for the same use case.
- Use only if you specifically need OpenAI’s behavior or compliance.

---

## Recommendation

- **Use Gemini 2.0 Flash** for the Finance Normalizer: lowest cost, good quality, simple API.
- Keep the **rule-based normalizer** as fallback when `GEMINI_API_KEY` is missing or when the Gemini call fails (no charge for failed calls).
