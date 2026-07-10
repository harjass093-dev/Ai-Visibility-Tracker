import { logger } from "./logger";

const GROQ_MODEL = "llama-3.3-70b-versatile";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export interface CheckResult {
  aiModel: string;
  brandMentioned: boolean;
  sentiment: "positive" | "neutral" | "negative";
  competitorsMentioned: string[];
  rawResponse: string;
}

/**
 * Sends a prompt to Groq's chat completion API and returns the raw text response.
 */
async function queryGroq(promptText: string): Promise<string> {
  const apiKey = process.env["GROQ_API_KEY"];
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY environment variable is required but was not provided.",
    );
  }

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: "user", content: promptText }],
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    logger.error({ status: res.status, body }, "Groq API request failed");
    throw new Error(`Groq API request failed with status ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new Error("Groq API response did not contain message content");
  }

  return content;
}

const POSITIVE_WORDS = [
  "best",
  "excellent",
  "great",
  "top",
  "leading",
  "popular",
  "recommend",
  "favorite",
  "outstanding",
  "reliable",
  "powerful",
  "loved",
];

const NEGATIVE_WORDS = [
  "worst",
  "poor",
  "bad",
  "avoid",
  "disappointing",
  "unreliable",
  "expensive",
  "limited",
  "lacking",
  "issues",
  "problems",
  "criticized",
];

function mentionsName(text: string, name: string): boolean {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\b${escaped}\\b`, "i");
  return pattern.test(text);
}

function detectSentiment(
  text: string,
  brandName: string,
): "positive" | "neutral" | "negative" {
  // Look at the sentence(s) mentioning the brand for nearby sentiment words.
  const sentences = text.split(/(?<=[.!?])\s+/);
  const relevant = sentences.filter((s) => mentionsName(s, brandName));
  const scope = relevant.length > 0 ? relevant.join(" ") : text;
  const lower = scope.toLowerCase();

  let score = 0;
  for (const word of POSITIVE_WORDS) {
    if (lower.includes(word)) score += 1;
  }
  for (const word of NEGATIVE_WORDS) {
    if (lower.includes(word)) score -= 1;
  }

  if (score > 0) return "positive";
  if (score < 0) return "negative";
  return "neutral";
}

/**
 * Runs a single mention-detection check: sends the prompt to Groq, then
 * looks for the brand name and any known competitor names in the response.
 */
export async function runMentionCheck(
  promptText: string,
  brandName: string,
  competitorNames: string[],
): Promise<CheckResult> {
  const rawResponse = await queryGroq(promptText);

  const brandMentioned = mentionsName(rawResponse, brandName);
  const competitorsMentioned = competitorNames.filter((name) =>
    mentionsName(rawResponse, name),
  );
  const sentiment = brandMentioned
    ? detectSentiment(rawResponse, brandName)
    : "neutral";

  return {
    aiModel: GROQ_MODEL,
    brandMentioned,
    sentiment,
    competitorsMentioned,
    rawResponse,
  };
}
