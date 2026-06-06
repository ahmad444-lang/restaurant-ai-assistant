import "server-only";

import Groq from "groq-sdk";

const groqApiKey = process.env.GROQ_API_KEY;

if (!groqApiKey) {
  throw new Error("Missing GROQ_API_KEY in environment variables.");
}

const groq = new Groq({
  apiKey: groqApiKey,
});

export function getGroqModel() {
  return process.env.GROQ_MODEL || "llama-3.1-8b-instant";
}

export async function generateGroqAnswer({
  systemPrompt,
  userMessage,
  temperature = 0.12,
  maxTokens = 700,
}: {
  systemPrompt: string;
  userMessage: string;
  temperature?: number;
  maxTokens?: number;
}) {
  const completion = await groq.chat.completions.create({
    model: getGroqModel(),
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userMessage,
      },
    ],
    temperature,
    max_tokens: maxTokens,
  });

  return completion.choices[0]?.message?.content?.trim() || "";
}