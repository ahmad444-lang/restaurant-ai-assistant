import "server-only";

export const EMBEDDING_MODEL = "jina-embeddings-v2-base-en";
export const EMBEDDING_DIMENSIONS = 768;

const jinaApiKey = process.env.JINA_API_KEY;

if (!jinaApiKey) {
  throw new Error("Missing JINA_API_KEY in environment variables.");
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function createEmbedding(input: string) {
  const cleaned = input.replace(/\s+/g, " ").trim();

  if (!cleaned) {
    throw new Error("Cannot create embedding for empty input.");
  }

  let lastError: unknown;

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch("https://api.jina.ai/v1/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jinaApiKey}`,
        },
        body: JSON.stringify({
          model: EMBEDDING_MODEL,
          input: [cleaned],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Jina embedding failed: ${response.status} ${errorText}`);
      }

      const json = await response.json();
      const embedding = json?.data?.[0]?.embedding;

      if (!Array.isArray(embedding)) {
        throw new Error("Invalid embedding returned from Jina.");
      }

      if (embedding.length !== EMBEDDING_DIMENSIONS) {
        throw new Error(
          `Invalid embedding dimensions. Expected ${EMBEDDING_DIMENSIONS}, got ${embedding.length}.`,
        );
      }

      return embedding as number[];
    } catch (error) {
      lastError = error;

      if (attempt < 4) {
        await sleep(2500 * attempt);
      }
    }
  }

  throw lastError;
}