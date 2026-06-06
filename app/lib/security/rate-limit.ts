import "server-only";

import { NextResponse } from "next/server";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitEntry>();

const DEFAULT_LIMIT = 20;
const DEFAULT_WINDOW_MS = 60 * 1000;

function cleanupExpiredBuckets() {
  const now = Date.now();

  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  const realIp = request.headers.get("x-real-ip");

  if (realIp) {
    return realIp.trim();
  }

  return "unknown";
}

export function checkRateLimit({
  key,
  limit = DEFAULT_LIMIT,
  windowMs = DEFAULT_WINDOW_MS,
}: {
  key: string;
  limit?: number;
  windowMs?: number;
}) {
  cleanupExpiredBuckets();

  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const freshEntry = {
      count: 1,
      resetAt: now + windowMs,
    };

    buckets.set(key, freshEntry);

    return {
      allowed: true,
      limit,
      remaining: Math.max(limit - 1, 0),
      resetAt: freshEntry.resetAt,
      retryAfterSeconds: 0,
    };
  }

  existing.count += 1;
  buckets.set(key, existing);

  const remaining = Math.max(limit - existing.count, 0);
  const retryAfterSeconds = Math.max(
    Math.ceil((existing.resetAt - now) / 1000),
    1,
  );

  return {
    allowed: existing.count <= limit,
    limit,
    remaining,
    resetAt: existing.resetAt,
    retryAfterSeconds,
  };
}

export function buildRateLimitHeaders(result: {
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds?: number;
}) {
  const headers = new Headers();

  headers.set("X-RateLimit-Limit", String(result.limit));
  headers.set("X-RateLimit-Remaining", String(result.remaining));
  headers.set("X-RateLimit-Reset", String(Math.ceil(result.resetAt / 1000)));

  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    headers.set("Retry-After", String(result.retryAfterSeconds));
  }

  return headers;
}

export function buildRateLimitResponse(result: {
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds?: number;
}) {
  return NextResponse.json(
    {
      success: false,
      error: "Too many requests. Please try again shortly.",
    },
    {
      status: 429,
      headers: buildRateLimitHeaders(result),
    },
  );
}