import "server-only";

import { supabaseAdmin } from "@/app/lib/supabase";
import { createEmbedding } from "./embeddings";

export type RetrievedChunk = {
  id: string;
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
};

export type ChatSource = {
  id: string;
  title: string;
  type: string;
  score: number;
};

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function includesAny(text: string, terms: string[]) {
  const q = normalize(text);
  return terms.some((term) => q.includes(normalize(term)));
}

function getMetadataType(chunk: RetrievedChunk) {
  return typeof chunk.metadata?.type === "string"
    ? chunk.metadata.type
    : "knowledge";
}

function getMetadataItem(chunk: RetrievedChunk) {
  return typeof chunk.metadata?.item === "string"
    ? chunk.metadata.item
    : "";
}

function isLocationQuery(query: string) {
  return includesAny(query, [
    "delivery",
    "deliver",
    "delivery time",
    "area",
    "city",
    "branch",
    "branches",
    "location",
    "locations",
    "gulberg branch",
    "dha branch",
    "johar town branch",
    "model town branch",
    "okara",
    "lahore",
    "karachi",
    "islamabad",
    "rawalpindi",
    "faisalabad",
    "multan",
    "peshawar",
    "sialkot",
    "gujranwala",
    "london",
  ]);
}

function isPaymentQuery(query: string) {
  return includesAny(query, [
    "payment",
    "pay",
    "cash",
    "card",
    "debit",
    "credit",
    "bank",
    "transfer",
    "cod",
    "otp",
    "pin",
    "cvv",
  ]);
}

function isTimingQuery(query: string) {
  return includesAny(query, [
    "timing",
    "timings",
    "time",
    "open",
    "close",
    "opening",
    "closing",
    "hours",
    "kab khulta",
    "kab band",
  ]);
}

function isSupportQuery(query: string) {
  return includesAny(query, [
    "refund",
    "complaint",
    "complain",
    "late",
    "missing",
    "wrong order",
    "cancel",
    "cancellation",
    "order status",
    "support",
    "compensation",
    "delivery late",
  ]);
}

function isMenuQuery(query: string) {
  return includesAny(query, [
    "menu",
    "food",
    "items",
    "pizza",
    "burger",
    "burgers",
    "deal",
    "deals",
    "combo",
    "offer",
    "price",
    "prices",
    "qeemat",
    "kitne",
    "kitnay",
    "details",
    "detail",
    "fries",
    "drink",
    "pasta",
    "wings",
    "garlic bread",
    "student combo",
    "family feast",
    "duo feast",
    "burger combo",
    "classic smash",
    "spicy crispy",
    "malai tikka",
    "pepperoni",
    "creamy tikka",
  ]);
}

function isOrderQuery(query: string) {
  return includesAny(query, [
    "order",
    "ordering",
    "quantity",
    "address",
    "name",
    "phone",
    "submit",
    "checkout",
    "place order",
    "chahiye",
    "confirm",
  ]);
}

function rerankAndFilterChunks(query: string, chunks: RetrievedChunk[]) {
  const menuQuery = isMenuQuery(query);
  const supportQuery = isSupportQuery(query);
  const paymentQuery = isPaymentQuery(query);
  const timingQuery = isTimingQuery(query);
  const orderQuery = isOrderQuery(query);

  const locationQuery =
    isLocationQuery(query) &&
    !menuQuery &&
    !supportQuery &&
    !paymentQuery &&
    !timingQuery &&
    !orderQuery;

  const allowedTypes = new Set<string>();

  if (locationQuery) {
    allowedTypes.add("delivery");
    allowedTypes.add("policy");
    allowedTypes.add("faq");
    allowedTypes.add("branch");
    allowedTypes.add("timing");
  }

  if (paymentQuery) {
    allowedTypes.add("payment");
    allowedTypes.add("policy");
  }

  if (timingQuery) {
    allowedTypes.add("timing");
    allowedTypes.add("branch");
    allowedTypes.add("policy");
  }

  if (supportQuery) {
    allowedTypes.add("policy");
  }

  if (orderQuery) {
    allowedTypes.add("ordering");
    allowedTypes.add("menu_item");
    allowedTypes.add("deal");
    allowedTypes.add("delivery");
    allowedTypes.add("payment");
    allowedTypes.add("policy");
  }

  if (menuQuery) {
    allowedTypes.add("menu_item");
    allowedTypes.add("deal");
    allowedTypes.add("faq");
    allowedTypes.add("ordering");
    allowedTypes.add("payment");
    allowedTypes.add("delivery");
    allowedTypes.add("timing");
    allowedTypes.add("policy");
  }

  const hasFocusedIntent =
    locationQuery ||
    paymentQuery ||
    timingQuery ||
    supportQuery ||
    menuQuery ||
    orderQuery;

  return chunks
    .map((chunk) => {
      const type = getMetadataType(chunk);
      const content = normalize(chunk.content);
      const title = normalize(getMetadataItem(chunk));
      const q = normalize(query);
      let score = chunk.similarity;

      if (locationQuery) {
        if (type === "branch") score += 0.45;
        if (type === "delivery") score += 0.3;
        if (type === "policy") score += 0.18;
        if (type === "timing") score += 0.12;
        if (content.includes("delivery areas")) score += 0.25;
        if (content.includes("branch")) score += 0.25;
        if (content.includes("confirmed branches")) score += 0.35;
        if (type === "menu_item" || type === "deal") score -= 0.5;
      }

      if (paymentQuery) {
        if (type === "payment") score += 0.4;
        if (type === "policy") score += 0.15;
        if (content.includes("payment safety")) score += 0.25;
        if (type === "menu_item" || type === "deal") score -= 0.3;
      }

      if (timingQuery) {
        if (type === "timing") score += 0.45;
        if (type === "branch") score += 0.35;
        if (content.includes("opening time")) score += 0.25;
        if (content.includes("closing time")) score += 0.25;
        if (content.includes("12 pm")) score += 0.15;
        if (content.includes("2 am")) score += 0.15;
        if (type === "menu_item" || type === "deal") score -= 0.35;
      }

      if (supportQuery) {
        if (type === "policy") score += 0.45;
        if (content.includes("refund")) score += 0.2;
        if (content.includes("complaint")) score += 0.2;
        if (content.includes("branch directly")) score += 0.25;
        if (type === "menu_item" || type === "deal") score -= 0.35;
      }

      if (orderQuery) {
        if (type === "ordering") score += 0.35;
        if (type === "menu_item" || type === "deal") score += 0.25;
        if (type === "delivery") score += 0.12;
        if (type === "payment") score += 0.12;
      }

      if (menuQuery) {
        if (type === "menu_item" || type === "deal") score += 0.55;
        if (type === "branch") score -= 0.55;
        if (type === "delivery") score -= 0.25;
        if (type === "timing") score -= 0.2;
      }

      if (title && q.includes(title)) {
        score += 0.45;
      }

      if (title.includes("gulberg") && q.includes("gulberg")) score += 0.35;
      if (title.includes("dha") && q.includes("dha")) score += 0.35;
      if (title.includes("johar town") && q.includes("johar")) score += 0.35;
      if (title.includes("model town") && q.includes("model town")) score += 0.35;

      return {
        ...chunk,
        similarity: score,
      };
    })
    .filter((chunk) => {
      if (!hasFocusedIntent) return true;

      const type = getMetadataType(chunk);

      if (allowedTypes.size === 0) return true;

      return allowedTypes.has(type);
    })
    .sort((a, b) => b.similarity - a.similarity);
}

export async function retrieveRestaurantKnowledge({
  query,
  matchCount = 7,
  matchThreshold = 0.18,
}: {
  query: string;
  matchCount?: number;
  matchThreshold?: number;
}) {
  const queryEmbedding = await createEmbedding(query);

  const { data, error } = await supabaseAdmin.rpc(
    "match_restaurant_knowledge",
    {
      query_embedding: queryEmbedding,
      match_count: Math.max(matchCount, 18),
      match_threshold: matchThreshold,
    },
  );

  if (error) {
    console.error("Supabase vector search error:", error);
    throw new Error("Failed to search restaurant knowledge.");
  }

  const chunks = ((data || []) as RetrievedChunk[]).map((chunk) => ({
    id: chunk.id,
    content: chunk.content,
    metadata: chunk.metadata || {},
    similarity: Number(chunk.similarity || 0),
  }));

  return rerankAndFilterChunks(query, chunks).slice(0, matchCount);
}

export function buildRagContext(chunks: RetrievedChunk[]) {
  if (chunks.length === 0) return "";

  return chunks
    .map((chunk, index) => {
      return `[${index + 1}]
Content: ${chunk.content}
Metadata: ${JSON.stringify(chunk.metadata)}
Similarity: ${chunk.similarity}`;
    })
    .join("\n\n");
}

export function buildSources(chunks: RetrievedChunk[]): ChatSource[] {
  return chunks.slice(0, 5).map((chunk) => {
    const item =
      typeof chunk.metadata?.item === "string"
        ? chunk.metadata.item
        : typeof chunk.metadata?.title === "string"
          ? chunk.metadata.title
          : "Restaurant Knowledge";

    const type =
      typeof chunk.metadata?.type === "string"
        ? chunk.metadata.type
        : "knowledge";

    return {
      id: chunk.id,
      title: item,
      type,
      score: chunk.similarity,
    };
  });
}