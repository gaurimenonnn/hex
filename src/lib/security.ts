import { NextResponse } from "next/server";
import { prisma } from "./prisma";

interface Bucket {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  hexRateLimitStore: Map<string, Bucket> | undefined;
};

const store = globalForRateLimit.hexRateLimitStore ?? new Map<string, Bucket>();
if (!globalForRateLimit.hexRateLimitStore) {
  globalForRateLimit.hexRateLimitStore = store;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; retryAfterSeconds: number; remaining: number } {
  const now = Date.now();
  const windowStart = now - options.windowMs;

  // Periodic lightweight cleanup to keep memory bounded
  if (store.size > 5000) {
    for (const [k, b] of store.entries()) {
      if (b.timestamps.length === 0 || b.timestamps[b.timestamps.length - 1] < windowStart) {
        store.delete(k);
      }
    }
  }

  const bucket = store.get(options.key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > windowStart);

  if (bucket.timestamps.length >= options.limit) {
    const oldestInWindow = bucket.timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + options.windowMs - now) / 1000)
    );
    store.set(options.key, bucket);
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  bucket.timestamps.push(now);
  store.set(options.key, bucket);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, options.limit - bucket.timestamps.length),
  };
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

/**
 * Hard database-persisted AI spend guardrails.
 * Persisted in SQLite so server restarts never reset your daily or monthly budget caps.
 */
export async function consumeGlobalAiQuota(
  kind: "standard" | "search" = "standard"
): Promise<{ allowed: boolean; reason?: string }> {
  const dailyLimit = parsePositiveInt(process.env.MAX_DAILY_AI_CALLS, 150);
  const monthlyLimit = parsePositiveInt(process.env.MAX_MONTHLY_AI_CALLS, 2500);
  const searchDailyLimit = parsePositiveInt(
    process.env.MAX_DAILY_SEARCH_GROUNDING_CALLS,
    40
  );

  const nowIso = new Date().toISOString();
  const dayKey = `day:${nowIso.slice(0, 10)}:all`;
  const monthKey = `month:${nowIso.slice(0, 7)}:all`;
  const searchDayKey = `day:${nowIso.slice(0, 10)}:search`;

  return prisma.$transaction(async (tx) => {
    const keysToCheck =
      kind === "search" ? [dayKey, monthKey, searchDayKey] : [dayKey, monthKey];
    const existing = await tx.aiUsageLedger.findMany({
      where: { bucketKey: { in: keysToCheck } },
    });
    const counts = new Map(existing.map((row) => [row.bucketKey, row.count]));

    if ((counts.get(monthKey) ?? 0) >= monthlyLimit) {
      return {
        allowed: false,
        reason:
          "Monthly AI capacity reached. You can still browse all roles, peers, mock requests, and career tools.",
      };
    }

    if ((counts.get(dayKey) ?? 0) >= dailyLimit) {
      return {
        allowed: false,
        reason:
          "Daily AI capacity reached for today. You can still browse the Explore All role catalog or try again tomorrow.",
      };
    }

    if (kind === "search" && (counts.get(searchDayKey) ?? 0) >= searchDailyLimit) {
      return {
        allowed: false,
        reason:
          "Daily live Google Search intel limit reached for today. Cached role lookups still work, or try again tomorrow.",
      };
    }

    await tx.aiUsageLedger.upsert({
      where: { bucketKey: dayKey },
      update: { count: { increment: 1 } },
      create: { bucketKey: dayKey, count: 1 },
    });

    await tx.aiUsageLedger.upsert({
      where: { bucketKey: monthKey },
      update: { count: { increment: 1 } },
      create: { bucketKey: monthKey, count: 1 },
    });

    if (kind === "search") {
      await tx.aiUsageLedger.upsert({
        where: { bucketKey: searchDayKey },
        update: { count: { increment: 1 } },
        create: { bucketKey: searchDayKey, count: 1 },
      });
    }

    return { allowed: true };
  });
}

export function rateLimitResponse(message: string, retryAfterSeconds: number) {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
}

export function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString().slice(0, 500);
  } catch {
    return null;
  }
}
