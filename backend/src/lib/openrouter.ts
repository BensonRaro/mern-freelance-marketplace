// OpenRouter chat completions — server-side only; the API key never reaches the client
import { apiError } from "./stripe-verify.js";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

// Model is configurable so a rate-limited free pool can be swapped without a code change
export const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL || "google/gemma-4-26b-a4b-it:free";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

// Ask the model for a JSON object and return it parsed — throws on transport/shape errors so
// Inngest can retry the step (free models are frequently upstream-rate-limited with a 429)
export async function chatJson(
  messages: ChatMessage[],
  maxTokens = 1400,
): Promise<unknown> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    throw apiError("OpenRouter is not configured — set OPENROUTER_API_KEY", 500, "AI_NOT_CONFIGURED");
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      // Optional attribution headers OpenRouter uses for dashboards
      "HTTP-Referer": process.env.FRONTEND_URL || "http://localhost:5173",
      "X-Title": "TalentHive",
    },
    body: JSON.stringify({ model: OPENROUTER_MODEL, messages, max_tokens: maxTokens, temperature: 0.2 }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    const retryable = res.status === 429 || res.status >= 500;
    throw apiError(
      `OpenRouter ${res.status}: ${summarize(detail) || res.statusText}`,
      retryable ? 503 : 400,
      retryable ? "AI_RATE_LIMITED" : "AI_REQUEST_FAILED",
    );
  }

  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = body.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw apiError("Model returned an empty response", 502, "AI_EMPTY_RESPONSE");
  }
  return extractJson(content);
}

// Pull the first JSON object out of a reply — models wrap JSON in prose or ``` fences
export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1]! : text;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw apiError("Model reply contained no JSON object", 502, "AI_BAD_JSON");
  }
  try {
    return JSON.parse(body.slice(start, end + 1));
  } catch {
    throw apiError("Model reply was not valid JSON", 502, "AI_BAD_JSON");
  }
}

// Short, log-safe extract of an error body (openrouter nests provider messages)
function summarize(raw: string) {
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string; metadata?: { raw?: string } } };
    return (parsed.error?.metadata?.raw ?? parsed.error?.message ?? "").slice(0, 300);
  } catch {
    return raw.slice(0, 300);
  }
}
